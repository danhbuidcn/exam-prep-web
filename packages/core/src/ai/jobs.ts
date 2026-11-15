import type { z } from "zod";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import type { Json } from "@exam-prep/shared";
import { countCall, quotaStatus } from "./budget";
import { inputHash } from "./hash";
import { AiError, getProvider, type AiProvider } from "./provider";
import { getStore, type JobRow } from "./store";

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

/** Local calendar day (YYYY-MM-DD) in the default timezone. */
function localDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: DEFAULT_TIMEZONE }).format(now);
}

/** Next local midnight in the default timezone, as a UTC instant. */
function nextLocalMidnight(now: Date): Date {
  const [y, m, d] = localDay(now).split("-").map(Number);
  const asUtc = Date.UTC(y, m - 1, d + 1);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DEFAULT_TIMEZONE,
    hourCycle: "h23",
    year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
  }).formatToParts(now);
  const p = Object.fromEntries(parts.map((x) => [x.type, Number(x.value)]));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(now.getTime() / 1000) * 1000;
  return new Date(asUtc - offset);
}

export async function runPending(
  opts: { provider?: AiProvider | null; now?: Date; max?: number } = {},
): Promise<{ ran: number; skipped: "no_key" | "quota" | null }> {
  const provider = opts.provider === undefined ? getProvider() : opts.provider;
  if (!provider) return { ran: 0, skipped: "no_key" };
  const now = opts.now ?? new Date();
  const store = getStore();
  const day = localDay(now);
  const defer = () => ({ status: "pending" as const, next_run_at: nextLocalMidnight(now).toISOString() });

  const jobs = await store.claimPending(now, opts.max ?? 5);
  let ran = 0;
  let skipped: "quota" | null = null;

  for (const job of jobs) {
    try {
      const quota = skipped ? "global" : await quotaStatus(day, job.user_id);
      if (quota !== "ok") {
        // Only the app-wide cap stops the whole run; a user's own cap defers just their jobs.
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
      } catch {
        // Store unavailable: the job stays 'running' and is reclaimed once its claim goes stale.
      }
    }
  }
  return { ran, skipped };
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

/**
 * Calls AI right away for a learner waiting on screen (S3: grammar check, word lookup, sentence check).
 * Same cache, quota and usage counting as queued jobs. Gives up after `timeoutMs` (spec: 10 s).
 */
export async function askNow<I, O>(
  handler: JobHandler<I, O>,
  input: I,
  userId: string,
  opts: { provider?: AiProvider | null; now?: Date; timeoutMs?: number } = {},
): Promise<AskResult<O>> {
  const provider = opts.provider === undefined ? getProvider() : opts.provider;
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

/** True when an AI key is configured (screens hide AI buttons otherwise). */
export function aiAvailable(): boolean {
  return getProvider() !== null;
}
