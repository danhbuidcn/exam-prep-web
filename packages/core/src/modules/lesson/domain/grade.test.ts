import { describe, expect, it } from "vitest";
import { attemptResult, dictationScore, gradeChoice, gradeLessonDictation, gradeShort, isStepDone, normalizeAnswer } from "./grade";

describe("short answers", () => {
  const ex = { accepted: ["paraphrase", "reword"] };
  it("ignores spaces, case and punctuation", () => {
    expect(normalizeAnswer("  Paraphrase! ")).toBe("paraphrase");
    expect(gradeShort(ex, "  Paraphrase!")).toBe(true);
    expect(gradeShort(ex, "REWORD.")).toBe(true);
  });
  it("rejects other words and empty input", () => {
    expect(gradeShort(ex, "copy")).toBe(false);
    expect(gradeShort(ex, "  !! ")).toBe(false);
  });
});

describe("choice", () => {
  it("compares the index", () => {
    expect(gradeChoice({ answer: 1 }, 1)).toBe(true);
    expect(gradeChoice({ answer: 1 }, 0)).toBe(false);
  });
});

describe("dictation", () => {
  const sentence = "Many people believe that cities are too crowded.";
  it("passes at 90% or more words", () => {
    expect(gradeLessonDictation({ sentence }, "many people believe that cities are too crowded")).toEqual({ ok: true, pct: 100 });
    const ten = { sentence: "one two three four five six seven eight nine ten" };
    expect(gradeLessonDictation(ten, "one two three four five six seven eight nine").ok).toBe(true);
    expect(gradeLessonDictation(ten, "one two three four five six seven eight").ok).toBe(false);
  });
  it("fails a clearly wrong answer", () => {
    expect(gradeLessonDictation({ sentence }, "many people believe cities are crowded").ok).toBe(false);
    expect(dictationScore(sentence, "")).toBe(0);
  });
  it("needs words in order", () => {
    expect(dictationScore("a b c d", "d c b a")).toBe(25);
  });
});

describe("attempts", () => {
  it("wrong once gives a hint, wrong twice reveals the answer", () => {
    expect(attemptResult(0, false)).toEqual({ state: "hint", tries: 1 });
    expect(attemptResult(1, false)).toEqual({ state: "reveal", tries: 2 });
    expect(attemptResult(0, true)).toEqual({ state: "ok", tries: 1 });
    expect(attemptResult(1, true)).toEqual({ state: "ok", tries: 2 });
  });
  it("counts ok and reveal as done", () => {
    expect(isStepDone("ok")).toBe(true);
    expect(isStepDone("reveal")).toBe(true);
    expect(isStepDone("hint")).toBe(false);
  });
});
