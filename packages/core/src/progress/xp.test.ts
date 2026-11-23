import { describe, expect, it } from "vitest";
import { XP, levelFromXp } from "./xp";

describe("XP table", () => {
  it("has the exact values", () => {
    expect(XP).toEqual({
      listening_drill: 10,
      reading_drill: 15,
      listening_full: 40,
      reading_full: 55,
      rewrite_fixed: 10,
      writing_submit: 20,
      speaking_submit: 20,
      rewrite_spoken: 20,
      vocab_session: 25,
      grammar_correct: 10,
      shadow_sentence: 10,
      toeic_writing: 50,
      toeic_correct: 10,
      dictation_sentence: 10,
      lesson_done: 30,
    });
  });
});

describe("levelFromXp", () => {
  it("starts at level 1", () => {
    expect(levelFromXp(0).level).toBe(1);
  });
  it("gives level 15 at 1551 XP", () => {
    expect(levelFromXp(1551).level).toBe(15);
  });
  it("reports progress inside the level", () => {
    // level 2 starts at 7 XP, level 3 at 28 XP
    expect(levelFromXp(10)).toEqual({ level: 2, current: 3, next: 21 });
  });
  it("caps at level 99", () => {
    expect(levelFromXp(10_000_000).level).toBe(99);
  });
});
