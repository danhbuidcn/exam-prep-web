import { describe, expect, it } from "vitest";
import { continueTarget, statusOf, type ProgressRow } from "./progress";

const row = (item_id: string, lesson_index: number, over: Partial<ProgressRow> = {}): ProgressRow => ({
  item_id,
  lesson_index,
  step: "learn",
  answers: [],
  completed_at: null,
  updated_at: "2026-12-23T08:00:00Z",
  ...over,
});

describe("topic progress", () => {
  it("maps a row to new / doing / done", () => {
    expect(statusOf(undefined)).toBe("new");
    expect(statusOf(row("a", 0))).toBe("doing");
    expect(statusOf(row("a", 0, { completed_at: "2026-12-23T09:00:00Z" }))).toBe("done");
  });

  it("continues the newest unfinished lesson at its step", () => {
    const rows = [
      row("a", 0, { step: "quiz", updated_at: "2026-12-23T07:00:00Z" }),
      row("b", 1, { step: "roleplay", updated_at: "2026-12-23T09:00:00Z" }),
    ];
    expect(continueTarget(["a", "b"], rows)).toEqual({ id: "b", lesson: 1, step: "roleplay" });
  });

  it("has nothing to continue before the first lesson, and moves on after a finished one", () => {
    expect(continueTarget(["a", "b"], [])).toBeNull();
    const done = { completed_at: "2026-12-23T09:00:00Z" };
    expect(continueTarget(["a", "b"], [row("a", 0, done), row("a", 1, done), row("a", 2, done)])).toEqual({
      id: "b",
      lesson: 0,
      step: "learn",
    });
    expect(continueTarget(["a"], [row("a", 0, done), row("a", 1, done), row("a", 2, done)])).toBeNull();
  });
});
