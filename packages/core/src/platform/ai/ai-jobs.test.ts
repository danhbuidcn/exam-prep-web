import { beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { enqueue, registerHandler, runPending } from "./ai-jobs";
import { memoryStore, setStore, type MemoryStore } from "./ai-job-store";
import { FakeProvider } from "./fake-ai-provider";
import { AiError } from "./ai-provider";

const schema = z.object({ band: z.number() });
let store: MemoryStore;

beforeEach(() => {
  store = memoryStore();
  setStore(store);
  process.env.AI_DAILY_LIMIT = "80";
  registerHandler<{ text: string }, { band: number }>({
    kind: "grade",
    schema,
    build: (i) => ({ model: "grade", system: "s", prompt: i.text }),
  });
});

describe("runPending", () => {
  it("runs no job without key", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const r = await runPending({ provider: null });
    expect(r).toEqual({ ran: 0, skipped: "no_key" });
    expect(store.jobs.get(jobId)?.status).toBe("pending");
  });

  it("runs a job and caches the result", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const r = await runPending({ provider: new FakeProvider({ band: 6 }) });
    expect(r).toEqual({ ran: 1, skipped: null });
    expect(store.jobs.get(jobId)).toMatchObject({ status: "done", result: { band: 6 } });
  });

  it("respects daily limit", async () => {
    process.env.AI_DAILY_LIMIT = "1";
    const a = await enqueue("grade", { text: "a" }, "u1");
    const b = await enqueue("grade", { text: "b" }, "u1");
    const now = new Date("2026-10-31T10:00:00Z");
    const r = await runPending({ provider: new FakeProvider({ band: 6 }), now });
    expect(r).toEqual({ ran: 1, skipped: "quota" });
    expect(store.jobs.get(a.jobId)?.status).toBe("done");
    const jb = store.jobs.get(b.jobId)!;
    expect(jb.status).toBe("pending");
    expect(jb.next_run_at).toBe("2026-10-31T17:00:00.000Z");
  });

  it("per-user limit defers only that user's extra job", async () => {
    store.limits.set("u1", 1);
    const a = await enqueue("grade", { text: "a" }, "u1");
    const b = await enqueue("grade", { text: "b" }, "u1");
    const c = await enqueue("grade", { text: "c" }, "u2");
    const r = await runPending({ provider: new FakeProvider({ band: 6 }), now: new Date("2026-10-31T10:00:00Z") });
    expect(r).toEqual({ ran: 2, skipped: null });
    expect(store.jobs.get(a.jobId)?.status).toBe("done");
    expect(store.jobs.get(b.jobId)).toMatchObject({ status: "pending", next_run_at: "2026-10-31T17:00:00.000Z" });
    expect(store.jobs.get(c.jobId)?.status).toBe("done");
  });

  it("defers on provider quota error", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const p = new FakeProvider(() => {
      throw new AiError("quota");
    });
    const r = await runPending({ provider: p, now: new Date("2026-10-31T10:00:00Z") });
    expect(r.skipped).toBe("quota");
    const j = store.jobs.get(jobId)!;
    expect(j.status).toBe("pending");
    expect(j.next_run_at).toBe("2026-10-31T17:00:00.000Z");
  });

  it("cache hit does not count usage", async () => {
    await enqueue("grade", { text: "a" }, "u1");
    const p = new FakeProvider({ band: 7 });
    await runPending({ provider: p });
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    expect(store.jobs.get(jobId)).toMatchObject({ status: "done", result: { band: 7 } });
    expect(p.calls).toBe(1);
    expect([...store.usage.values()].reduce((a, b) => a + b, 0)).toBe(1);
  });

  it("invalid json retries after 1 minute", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const now = new Date("2026-10-31T10:00:00Z");
    const p = new FakeProvider(() => {
      throw new AiError("invalid_json");
    });
    await runPending({ provider: p, now });
    const j = store.jobs.get(jobId)!;
    expect(j).toMatchObject({ status: "pending", attempts: 1, last_error: "invalid_json" });
    expect(j.next_run_at).toBe("2026-10-31T10:01:00.000Z");
  });

  it("fails after 5 attempts", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const p = new FakeProvider(() => {
      throw new AiError("invalid_json");
    });
    let now = new Date("2026-10-31T10:00:00Z");
    for (let i = 0; i < 5; i++) {
      await runPending({ provider: p, now });
      now = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    }
    expect(store.jobs.get(jobId)).toMatchObject({ status: "failed", attempts: 5 });
  });

  it("build throws: job retries after 1 minute and later jobs still run", async () => {
    registerHandler<{ text: string }, { band: number }>({
      kind: "bad",
      schema,
      build: () => {
        throw new Error("boom");
      },
    });
    const bad = await enqueue("bad", { text: "a" }, "u1");
    const ok = await enqueue("grade", { text: "b" }, "u1");
    const now = new Date("2026-10-31T10:00:00Z");
    const r = await runPending({ provider: new FakeProvider({ band: 6 }), now });
    expect(r.ran).toBe(1);
    const j = store.jobs.get(bad.jobId)!;
    expect(j).toMatchObject({ status: "pending", attempts: 1 });
    expect(j.next_run_at).toBe("2026-10-31T10:01:00.000Z");
    expect(store.jobs.get(ok.jobId)?.status).toBe("done");
  });

  it("store write failure goes through retry path", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const now = new Date("2026-10-31T10:00:00Z");
    const orig = store.putCache;
    store.putCache = async () => {
      throw new Error("db down");
    };
    await runPending({ provider: new FakeProvider({ band: 6 }), now });
    store.putCache = orig;
    expect(store.jobs.get(jobId)).toMatchObject({ status: "pending", attempts: 1 });
  });

  it("config error fails the job without retry", async () => {
    const { jobId } = await enqueue("grade", { text: "a" }, "u1");
    const p = new FakeProvider(() => {
      throw new AiError("config", "Missing GEMINI_MODEL_GRADE");
    });
    await runPending({ provider: p });
    expect(store.jobs.get(jobId)).toMatchObject({ status: "failed", last_error: "Missing GEMINI_MODEL_GRADE" });
  });

  it("reclaims running jobs claimed more than 5 minutes ago", async () => {
    const now = new Date("2026-10-31T10:00:00Z");
    const stale = await enqueue("grade", { text: "a" }, "u1");
    const fresh = await enqueue("grade", { text: "b" }, "u1");
    store.jobs.get(stale.jobId)!.status = "running";
    store.jobs.get(stale.jobId)!.started_at = new Date(now.getTime() - 6 * 60_000).toISOString();
    store.jobs.get(fresh.jobId)!.status = "running";
    store.jobs.get(fresh.jobId)!.started_at = new Date(now.getTime() - 2 * 60_000).toISOString();
    const r = await runPending({ provider: new FakeProvider({ band: 6 }), now });
    expect(r.ran).toBe(1);
    expect(store.jobs.get(stale.jobId)?.status).toBe("done");
    expect(store.jobs.get(fresh.jobId)?.status).toBe("running");
  });
});
