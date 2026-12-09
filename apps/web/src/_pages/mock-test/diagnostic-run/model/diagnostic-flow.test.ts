import { describe, expect, it } from "vitest";
import { answeredCount, skillAfter } from "./diagnostic-flow";

describe("placement flow", () => {
  it("does 3 Reading testlets, then 3 Listening, then ends", () => {
    expect(skillAfter("reading", 1)).toBe("reading");
    expect(skillAfter("reading", 3)).toBe("listening");
    expect(skillAfter("listening", 2)).toBe("listening");
    expect(skillAfter("listening", 3)).toBeNull();
  });
  it("moves on when the pool of a skill is empty or used up", () => {
    expect(skillAfter("reading", 0, true)).toBe("listening");
    expect(skillAfter("listening", 1, true)).toBeNull();
  });
  it("counts only non-empty answers", () => {
    expect(answeredCount({ a: { value: " " }, b: { value: "x" }, c: { value: [] }, d: { value: ["A"] }, e: {} })).toBe(2);
  });
});
