import { beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { askNow, type JobHandler } from "./ai-jobs";
import { FakeProvider } from "./fake-ai-provider";
import { memoryStore, setStore } from "./ai-job-store";
import type { AiProvider } from "./ai-provider";

const handler: JobHandler<{ text: string }, { ok: boolean }> = {
  kind: "test_check",
  schema: z.object({ ok: z.boolean() }),
  build: (i) => ({ model: "light", system: "s", prompt: i.text }),
};

beforeEach(() => {
  setStore(memoryStore());
  process.env.AI_DAILY_LIMIT = "80";
});

describe("askNow", () => {
  it("no key → unavailable", async () => {
    expect(await askNow(handler, { text: "a" }, "u1", { provider: null })).toEqual({ status: "unavailable" });
  });

  it("returns the result and serves the second call from cache", async () => {
    expect(await askNow(handler, { text: "a" }, "u1", { provider: new FakeProvider({ ok: true }) })).toEqual({
      status: "done",
      result: { ok: true },
    });
    const broken = { name: "x", generateJson: () => Promise.reject(new Error("should not call")) } as unknown as AiProvider;
    expect(await askNow(handler, { text: "a" }, "u1", { provider: broken })).toEqual({ status: "done", result: { ok: true } });
  });

  it("gives up after the timeout", async () => {
    const slow = { name: "slow", generateJson: () => new Promise((r) => setTimeout(() => r({ ok: true }), 200)) } as unknown as AiProvider;
    expect(await askNow(handler, { text: "b" }, "u1", { provider: slow, timeoutMs: 20 })).toEqual({ status: "timeout" });
  });

  it("over the daily limit → quota", async () => {
    process.env.AI_DAILY_LIMIT = "0";
    expect(await askNow(handler, { text: "c" }, "u1", { provider: new FakeProvider({ ok: true }) })).toEqual({ status: "quota" });
  });
});
