import { describe, expect, it } from "vitest";
import { MILESTONE_UNITS, ROAD_ENABLED_KINDS, STEPS_PER_UNIT, UNITS, UNIT_TOPICS, itemKey, milestoneOfUnit, parseItemKey, stepOf, stepsOf, tierOfUnit } from "./curriculum";
import { currentStepNo, streakOf, unitOfStepNo, unitSteps } from "./progress";

describe("curriculum", () => {
  it("has 46 units with a topic each and 10 steps per unit", () => {
    expect(UNIT_TOPICS).toHaveLength(UNITS);
    expect(new Set(UNIT_TOPICS).size).toBe(UNITS);
    expect(stepsOf(1)).toHaveLength(STEPS_PER_UNIT);
    expect(stepsOf(46).map((s) => s.no)).toEqual(Array.from({ length: 10 }, (_, i) => 451 + i));
  });

  it("maps units to tiers and milestones", () => {
    expect([1, 2, 3, 12, 13, 28, 29, 46].map(tierOfUnit)).toEqual(["pre", "pre", "foundation", "foundation", "format", "format", "precision", "precision"]);
    expect([1, 12, 13, 28, 29, 37, 38, 46].map(milestoneOfUnit)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(MILESTONE_UNITS).toEqual([12, 28, 37, 46]);
  });

  it("step 9 is the review, step 10 the unit check", () => {
    const steps = stepsOf(5);
    expect(steps[8].type).toBe("review");
    expect(steps[9].type).toBe("check");
    expect(steps[9].items.map((i) => i.kind)).toContain("weekly_check");
    expect(steps.slice(0, 8).every((s) => s.type === "learn")).toBe(true);
  });

  it("only uses kinds that have a screen and every step has items", () => {
    for (let unit = 1; unit <= UNITS; unit++) {
      for (const step of stepsOf(unit)) {
        expect(step.items.length).toBeGreaterThanOrEqual(2);
        for (const item of step.items) expect(ROAD_ENABLED_KINDS).toContain(item.kind);
      }
    }
  });

  it("item keys are unique and parse back", () => {
    const keys = new Set<string>();
    for (let unit = 1; unit <= UNITS; unit++) for (const step of stepsOf(unit)) for (const item of step.items) keys.add(item.key);
    expect(keys.size).toBeGreaterThan(UNITS * STEPS_PER_UNIT * 2);
    const parsed = parseItemKey(itemKey(3, 2, 1));
    expect(parsed?.step.no).toBe(22);
    expect(parsed?.item.key).toBe("u3s2i1");
    expect(parseItemKey("u47s1i1")).toBeNull();
    expect(parseItemKey("u1s11i1")).toBeNull();
    expect(parseItemKey("u1s1i9")).toBeNull();
    expect(parseItemKey("nope")).toBeNull();
    expect(parseItemKey("diag")).toBeNull();
  });

  it("higher tiers practise more Reading and Listening", () => {
    const count = (unit: number) => stepsOf(unit).flatMap((s) => s.items).filter((i) => i.kind === "reading" || i.kind === "listening").length;
    expect(count(1)).toBe(0);
    expect(count(20)).toBeGreaterThan(count(5));
  });
});

describe("road progress", () => {
  const doneKeys = (unit: number, upTo: number) => {
    const keys = new Set<string>();
    for (let i = 1; i <= upTo; i++) for (const item of stepOf(unit, i).items) keys.add(item.key);
    return keys;
  };

  it("a new learner is at step 1 with the next steps locked", () => {
    const options = { startUnit: 1, done: new Set<string>(), showDiagnostic: false };
    expect(currentStepNo(options)).toBe(1);
    const steps = unitSteps(1, options);
    expect(steps.map((s) => s.state)).toEqual(["current", ...Array(9).fill("locked")]);
  });

  it("the next step opens only when every item of the current one is done", () => {
    const step1 = stepOf(1, 1);
    const partial = { startUnit: 1, done: new Set(step1.items.slice(0, -1).map((i) => i.key)), showDiagnostic: false };
    expect(currentStepNo(partial)).toBe(1);
    expect(unitSteps(1, partial)[0]).toMatchObject({ state: "current", doneCount: step1.items.length - 1, total: step1.items.length });
    const full = { ...partial, done: doneKeys(1, 1) };
    expect(currentStepNo(full)).toBe(2);
    expect(unitSteps(1, full).map((s) => s.state).slice(0, 3)).toEqual(["done", "current", "locked"]);
  });

  it("items done out of order in a later step do not open it", () => {
    const done = new Set([stepOf(1, 3).items[0].key]);
    expect(currentStepNo({ startUnit: 1, done, showDiagnostic: false })).toBe(1);
  });

  it("finishing the 10th step moves to the next unit", () => {
    const options = { startUnit: 1, done: doneKeys(1, 10), showDiagnostic: false };
    expect(currentStepNo(options)).toBe(11);
    expect(unitOfStepNo(11)).toBe(2);
  });

  it("units before the start unit count as done", () => {
    const options = { startUnit: 13, done: new Set<string>(), showDiagnostic: false };
    expect(currentStepNo(options)).toBe(121);
    expect(unitSteps(5, options).every((s) => s.state === "done")).toBe(true);
    expect(unitSteps(14, options).every((s) => s.state === "locked")).toBe(true);
  });

  it("the placement check is the first item of the start step until it is done", () => {
    const shown = unitSteps(1, { startUnit: 1, done: new Set(), showDiagnostic: true });
    expect(shown[0].keys[0]).toBe("diag");
    expect(shown[0].total).toBe(stepOf(1, 1).items.length + 1);
    const withoutIt = unitSteps(1, { startUnit: 1, done: new Set(), showDiagnostic: false });
    expect(withoutIt[0].keys).not.toContain("diag");
    // Other units never show it.
    expect(unitSteps(2, { startUnit: 1, done: new Set(), showDiagnostic: true })[0].keys).not.toContain("diag");
  });

  it("all done → no current step", () => {
    const done = new Set<string>();
    for (let unit = 1; unit <= UNITS; unit++) for (const step of stepsOf(unit)) for (const item of step.items) done.add(item.key);
    expect(currentStepNo({ startUnit: 1, done, showDiagnostic: false })).toBe(UNITS * STEPS_PER_UNIT + 1);
  });
});

describe("day streak", () => {
  it("counts consecutive days ending today", () => {
    expect(streakOf(new Set(["2026-11-17", "2026-11-18", "2026-11-19"]), "2026-11-19")).toBe(3);
  });
  it("today not done yet: the run ending yesterday still counts", () => {
    expect(streakOf(new Set(["2026-11-17", "2026-11-18"]), "2026-11-19")).toBe(2);
  });
  it("a missed day resets, without penalty beyond that", () => {
    expect(streakOf(new Set(["2026-11-16", "2026-11-18"]), "2026-11-19")).toBe(1);
    expect(streakOf(new Set(["2026-11-15"]), "2026-11-19")).toBe(0);
    expect(streakOf(new Set(), "2026-11-19")).toBe(0);
  });
  it("works across a month change", () => {
    expect(streakOf(new Set(["2026-10-31", "2026-11-01"]), "2026-11-01")).toBe(2);
  });
});
