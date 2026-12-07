// Opt-in check against the real Gemini API (costs one free call): REAL_AI=1 GEMINI_API_KEY=… GEMINI_MODEL_LIGHT=… npx vitest run examiner.real
import { describe, expect, it } from "vitest";
import { memoryStore, setStore } from "../ai/store";
import { gradeExamAnswerNow } from "./examiner";

describe.skipIf(process.env.REAL_AI !== "1")("examiner with real Gemini", () => {
  it("grades one answer in the schema", async () => {
    setStore(memoryStore());
    delete process.env.AI_PROVIDER;
    const out = await gradeExamAnswerNow("real-user", {
      part: 1, question: "Do you work or are you a student?", durationMs: 14_000, lang: "vi",
      transcript: "I am a student. I study business at a university in Hanoi. I like it because the teachers is very good and I can learn a lot of things.",
    });
    console.log(JSON.stringify(out, null, 1));
    expect(out.status).toBe("done");
  }, 60_000);
});
