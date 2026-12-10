import { describe, expect, it } from "vitest";
import { predictBands } from "./domain/band";
import { daysToExamOf } from "./application/dashboard";
import { levelOfPart } from "./application/diagnostic";
import { focusSkills } from "./application/plan-learner";
import { feasibilityOf } from "./application/plan-today";
import { activityCount, heatLevel } from "./application/stats";
import { emptyActivity } from "./domain/completion";

describe("feasibilityOf (F1)", () => {
  it("labels by hours available / minimum hours needed", () => {
    const feasible = feasibilityOf(3, 7, 65, 120, 7);
    expect(feasible.hoursAvailable).toBe(Math.round((65 * 120 * 7) / 60));
    expect(feasible.label).toBe(
      feasible.hoursAvailable >= feasible.hoursNeeded.min
        ? "feasible"
        : feasible.hoursAvailable >= feasible.hoursNeeded.min / 2
          ? "ambitious"
          : "very_ambitious",
    );
    expect(feasibilityOf(3, 7, 4, 15, 3).label).toBe("very_ambitious");
  });
  it("is feasible when the target is already reached", () => {
    expect(feasibilityOf(7, 6.5, 10, 30, 5)).toMatchObject({ label: "feasible", hoursNeeded: { min: 0, max: 0 } });
  });
});

describe("focusSkills (F6)", () => {
  const targets = { r: 7, l: 7, w: 7, s: 7 };
  const none = { r: 0, l: 0, w: 0, s: 0 };
  it("focus = furthest from target, near = closest", () => {
    const bands = predictBands({ graded: { r: [6.5], l: [5], w: [], s: [] }, diagnostic: {}, profileBand: null });
    expect(focusSkills(bands, targets, none)).toEqual({ focus: "l", near: "r" });
  });
  it("ties go to the skill with fewer graded works, then W, S, L, R", () => {
    const bands = predictBands({ graded: { r: [5], l: [5], w: [], s: [] }, diagnostic: {}, profileBand: null });
    expect(focusSkills(bands, targets, { ...none, r: 1, l: 3 }).focus).toBe("r");
    expect(focusSkills(bands, targets, none).focus).toBe("l");
    expect(focusSkills(bands, targets, none, ["r", "l", "w", "s"]).focus).toBe("w");
  });
});

describe("levelOfPart (F2)", () => {
  it("maps Reading passages and Listening sections to levels", () => {
    expect([1, 2, 3].map((p) => levelOfPart("reading", p))).toEqual(["easy", "medium", "hard"]);
    expect([1, 2, 3, 4].map((p) => levelOfPart("listening", p))).toEqual(["easy", "medium", "medium", "hard"]);
  });
});

describe("heat map (F10)", () => {
  it("levels 0 · 1–2 · 3–5 · ≥ 6", () => {
    expect([0, 1, 2, 3, 5, 6, 20].map(heatLevel)).toEqual([0, 1, 1, 2, 2, 3, 3]);
  });
  it("counts every kind of activity", () => {
    const a = {
      ...emptyActivity(),
      vocabSessions: 1,
      newWords: 1,
      grammar: 1,
      grammarChecks: 1,
      dictations: 2,
      exams: 1,
      attempts: [{ skill: "r" as const, testRef: null }],
    };
    expect(activityCount(a)).toBe(8);
    expect(activityCount(undefined)).toBe(0);
  });
});

describe("daysToExamOf (F8)", () => {
  it("counts days left, null without a date or after it", () => {
    expect(daysToExamOf("2026-11-15", "2026-12-15")).toBe(30);
    expect(daysToExamOf("2026-11-15", "2026-11-15")).toBe(0);
    expect(daysToExamOf("2026-11-15", "2026-11-01")).toBeNull();
    expect(daysToExamOf("2026-11-15", null)).toBeNull();
  });
});
