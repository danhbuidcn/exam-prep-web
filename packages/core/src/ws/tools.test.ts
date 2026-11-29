import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { memoryStore, setStore } from "../ai/store";
import type { UserContext } from "../user-context";
import { gradePastedWriting, sampleWritingFor } from "./tools";

// A user with no saved settings (language falls back to Vietnamese); the AI is the deterministic demo provider.
const ctx = { userId: "u1", db: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }) } } as unknown as UserContext;
const essay = (n: number) => Array.from({ length: n }, (_, i) => `Remote work saves time number ${i}.`).join(" ");

beforeEach(() => {
  setStore(memoryStore());
  process.env.AI_PROVIDER = "fake";
  process.env.AI_DAILY_LIMIT = "80";
});
afterEach(() => {
  delete process.env.AI_PROVIDER;
});

describe("F6 tools (Writing Task 2)", () => {
  it("does not ask AI for an essay under the floor", async () => {
    expect(await gradePastedWriting(ctx, { prompt: "", text: "too short" })).toEqual({ status: "too_short", wordCount: 2 });
  });

  it("grades a pasted essay: bands, comments and checked issues", async () => {
    const out = await gradePastedWriting(ctx, { prompt: "Is remote work good?", text: essay(30) });
    expect(out.status).toBe("done");
    if (out.status !== "done") return;
    expect(out.result.wordCount).toBe(180);
    expect(out.result.bands.overall).toBeGreaterThan(0);
    expect(out.result.improvement.filter((i) => i.priority)).toHaveLength(1);
  });

  it("writes a sample with its own word count", async () => {
    const out = await sampleWritingFor(ctx, { prompt: "Is remote work good for everyone?", band: 8, idea: "" });
    expect(out.status).toBe("done");
    if (out.status !== "done") return;
    expect(out.result.wordCount).toBe(out.result.text.split(/\s+/).length);
    expect(out.result.analysis.cohesion[0].quote).toBe("In conclusion");
  });

  it("over the daily limit → quota", async () => {
    process.env.AI_DAILY_LIMIT = "0";
    expect(await sampleWritingFor(ctx, { prompt: "Is remote work good for everyone?", band: 7, idea: "" })).toEqual({ status: "quota" });
  });
});
