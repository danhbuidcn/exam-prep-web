import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { FakeProvider } from "./fake-ai-provider";

const keys: Record<string, FakeProvider | null> = {};
vi.mock("./user-keys", () => ({
  getUserProvider: async (u: string) => keys[u] ?? null,
  userHasKey: async (u: string) => (keys[u] ?? null) !== null,
}));

import { aiAvailable, askNow, enqueue, registerHandler, runPending } from "./ai-jobs";
import { memoryStore, setStore, type MemoryStore } from "./ai-job-store";

let store: MemoryStore;
beforeEach(() => {
  store = memoryStore();
  setStore(store);
  process.env.AI_DAILY_LIMIT = "80";
  for (const k of Object.keys(keys)) delete keys[k];
  registerHandler<{ text: string }, { n: number }>({
    kind: "k",
    schema: z.object({ n: z.number() }),
    build: (i) => ({ model: "grade", system: "s", prompt: i.text }),
  });
});

describe("per-user keys", () => {
  it("askNow without a key → unavailable (no server fallback)", async () => {
    const handler = {
      kind: "k",
      schema: z.object({ n: z.number() }),
      build: () => ({ model: "light" as const, system: "s", prompt: "p" }),
    };
    expect(await askNow(handler, {}, "nokey")).toEqual({ status: "unavailable" });
    expect(await aiAvailable("nokey")).toBe(false);
  });

  it("runPending uses each user's own key; a user without key stays pending", async () => {
    keys.a = new FakeProvider({ n: 1 });
    keys.b = new FakeProvider({ n: 2 });
    const ja = (await enqueue("k", { text: "x" }, "a")).jobId;
    const jb = (await enqueue("k", { text: "y" }, "b")).jobId;
    const jc = (await enqueue("k", { text: "z" }, "c")).jobId;
    const r = await runPending();
    expect(r.ran).toBe(2);
    expect(store.jobs.get(ja)?.result).toEqual({ n: 1 });
    expect(store.jobs.get(jb)?.result).toEqual({ n: 2 });
    expect(store.jobs.get(jc)?.status).toBe("pending");
  });
});
