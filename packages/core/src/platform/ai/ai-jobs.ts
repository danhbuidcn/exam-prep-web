import type { z } from "zod";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import type { Json } from "@exam-prep/shared";
import { countCall, quotaStatus } from "./ai-budget";
import { inputHash } from "./prompt-hash";
import { AiError, type AiProvider } from "./ai-provider";
import { getUserProvider, userHasKey } from "./user-keys";
import { getStore, type JobRow } from "./ai-job-store";

export type JobHandler<I, O> = {
  kind: string;
  schema: z.ZodType<O>;
  build(input: I): { model: "grade" | "light"; system: string; prompt: string };
};

const MAX_ATTEMPTS = 5;
const BACKOFF_MINUTES = [1, 10, 60];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handlers = new Map<string, JobHandler<any, any>>();

export function registerHandler<I, O>(h: JobHandler<I, O>): void {
  handlers.set(h.kind, h);
}

export async function enqueue<I>(kind: string, input: I, userId: string): Promise<{ jobId: string }> {
  const hash = inputHash(kind, input);
  const store = getStore();
  const cached = await store.getCache(hash);
  const job = await store.insertJob({
    user_id: userId,
    kind,
    input: input as NonNullable<Json>,
    input_hash: hash,
    ...(cached !== null ? { status: "done" as const, result: cached } : {}),
  });
  return { jobId: job.id };
}

function localDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: DEFAULT_TIMEZONE }).format(now);
}

function nextLocalMidnight(now: Date): Date {
  const [y, m, d] = localDay(now).split("-").map(Number);
  const asUtc = Date.UTC(y, m - 1, d + 1);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DEFAULT_TIMEZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(now);
  const p = Object.fromEntries(parts.map((x) => [x.type, Number(x.value)]));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(now.getTime() / 1000) * 1000;
  return new Date(asUtc - offset);
}

export async function runPending(
  opts: { provider?: AiProvider | null; now?: Date; max?: number } = {},
): Promise<{ ran: number; skipped: "no_key" | "quota" | null }> {
  const now = opts.now ?? new Date();
  const store = getStore();
  const day = localDay(now);
  const defer = () => ({ status: "pending" as const, next_run_at: nextLocalMidnight(now).toISOString() });

  const jobs = await store.claimPending(now, opts.max ?? 5);
  let ran = 0;
  let skipped: "quota" | null = null;
  // One provider lookup per user per run; null = that user has no key.
  const providers = new Map<string, AiProvider | null>();
  const providerFor = async (userId: string): Promise<AiProvider | null> => {
    if (opts.provider !== undefined) return opts.provider;
    if (!providers.has(userId)) providers.set(userId, await getUserProvider(userId));
    return providers.get(userId) ?? null;
  };
  let noKey = 0;

  for (const job of jobs) {
    try {
      const provider = await providerFor(job.user_id);
      if (!provider) {
        // No key: leave the job pending, do not count quota.
        noKey++;
        await store.updateJob(job.id, { status: "pending", next_run_at: new Date(now.getTime() + 10 * 60_000).toISOString() });
        continue;
      }
      const quota = skipped ? "global" : await quotaStatus(day, job.user_id);
      if (quota !== "ok") {
        if (quota === "global") skipped = "quota";
        await store.updateJob(job.id, defer());
        continue;
      }
      const handler = handlers.get(job.kind);
      if (!handler) {
        await store.updateJob(job.id, { status: "failed", last_error: `no handler for ${job.kind}` });
        continue;
      }
      const req = handler.build(job.input);
      await countCall(day, req.model);
      const result = await provider.generateJson({ ...req, schema: handler.schema, kind: handler.kind });
      await store.putCache(job.input_hash, job.kind, result as NonNullable<Json>);
      await store.updateJob(job.id, { status: "done", result: result as Json, last_error: null });
      ran++;
    } catch (e) {
      try {
        if (e instanceof AiError && e.code === "quota") {
          skipped = "quota";
          await store.updateJob(job.id, { ...defer(), last_error: e.code });
        } else if (e instanceof AiError && e.code === "config") {
          await store.updateJob(job.id, { status: "failed", last_error: e.message });
        } else {
          await fail(job, e instanceof AiError ? e.code : "network", now);
        }
      } catch {}
    }
  }
  return { ran, skipped: ran === 0 && skipped === null && noKey > 0 ? "no_key" : skipped };
}

async function fail(job: JobRow, error: string, now: Date): Promise<void> {
  const attempts = job.attempts + 1;
  if (attempts >= MAX_ATTEMPTS) {
    await getStore().updateJob(job.id, { status: "failed", attempts, last_error: error });
    return;
  }
  const minutes = BACKOFF_MINUTES[Math.min(attempts, BACKOFF_MINUTES.length) - 1];
  await getStore().updateJob(job.id, {
    status: "pending",
    attempts,
    last_error: error,
    next_run_at: new Date(now.getTime() + minutes * 60_000).toISOString(),
  });
}

export type AskResult<O> = { status: "done"; result: O } | { status: "unavailable" | "quota" | "timeout" | "failed" };

export async function askNow<I, O>(
  handler: JobHandler<I, O>,
  input: I,
  userId: string,
  opts: { provider?: AiProvider | null; now?: Date; timeoutMs?: number } = {},
): Promise<AskResult<O>> {
  const provider = opts.provider === undefined ? await getUserProvider(userId) : opts.provider;
  if (!provider) return { status: "unavailable" };
  const store = getStore();
  const hash = inputHash(handler.kind, input);
  const cached = await store.getCache(hash);
  if (cached !== null) return { status: "done", result: cached as O };
  const day = localDay(opts.now ?? new Date());
  if ((await quotaStatus(day, userId)) !== "ok") return { status: "quota" };
  const req = handler.build(input);
  await countCall(day, req.model);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), opts.timeoutMs ?? 10_000);
  });
  try {
    const result = await Promise.race([provider.generateJson({ ...req, schema: handler.schema, kind: handler.kind }), timeout]);
    if (result === "timeout") return { status: "timeout" };
    await store.putCache(hash, handler.kind, result as NonNullable<Json>);
    return { status: "done", result: result as O };
  } catch (e) {
    return { status: e instanceof AiError && e.code === "quota" ? "quota" : "failed" };
  } finally {
    clearTimeout(timer);
  }
}

export async function aiAvailable(userId: string): Promise<boolean> {
  return userHasKey(userId);
}
