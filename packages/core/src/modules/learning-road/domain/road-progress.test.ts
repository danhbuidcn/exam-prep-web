import { describe, expect, it } from "vitest";
import { UNITS, stepOf } from "./curriculum/index";
import { milestoneItemKey } from "./milestone";
import { roadProgress, streakOf, type RoadOptions } from "./progress";

describe("road progress", () => {
  const keysOf = (unit: number, upTo: number) =>
    Array.from({ length: upTo }, (_, i) => stepOf(unit, i + 1).items.map((item) => item.key)).flat();
  const doneKeys = (unit: number, upTo: number) => new Set(keysOf(unit, upTo));
  const unitsDone = (from: number, to: number) => {
    const keys = new Set<string>();
    for (let unit = from; unit <= to; unit++) for (const key of keysOf(unit, 10)) keys.add(key);
    return keys;
  };
  const states = (options: RoadOptions, key: string) => roadProgress(options).segments.find((s) => s.segment.key === key)!.steps;

  it("a new learner is at step 1 with the next steps locked", () => {
    const options = { startUnit: 1, done: new Set<string>(), showDiagnostic: false };
    expect(roadProgress(options).current?.step.no).toBe(1);
    expect(states(options, "1").map((s) => s.state)).toEqual(["current", ...Array(9).fill("locked")]);
  });

  it("the next step opens only when every item of the current one is done", () => {
    const step1 = stepOf(1, 1);
    const partial = { startUnit: 1, done: new Set(step1.items.slice(0, -1).map((i) => i.key)), showDiagnostic: false };
    expect(roadProgress(partial).current?.step.no).toBe(1);
    expect(states(partial, "1")[0]).toMatchObject({ state: "current", doneCount: step1.items.length - 1, total: step1.items.length });
    const full = { ...partial, done: doneKeys(1, 1) };
    expect(roadProgress(full).current?.step.no).toBe(2);
    expect(
      states(full, "1")
        .map((s) => s.state)
        .slice(0, 3),
    ).toEqual(["done", "current", "locked"]);
  });

  it("items done out of order in a later step do not open it", () => {
    const done = new Set([stepOf(1, 3).items[0].key]);
    expect(roadProgress({ startUnit: 1, done, showDiagnostic: false }).current?.step.no).toBe(1);
  });

  it("finishing the 10th step moves to the next unit", () => {
    const progress = roadProgress({ startUnit: 1, done: doneKeys(1, 10), showDiagnostic: false });
    expect(progress.current?.step.no).toBe(11);
    expect(progress.segments[progress.currentSegment].segment.key).toBe("2");
  });

  it("units before the start unit count as done, their milestone too", () => {
    const options = { startUnit: 13, done: new Set<string>(), showDiagnostic: false };
    expect(roadProgress(options).current?.step.no).toBe(121);
    expect(states(options, "5").every((s) => s.state === "done")).toBe(true);
    expect(states(options, "12").map((s) => s.state)).toEqual(Array(11).fill("done"));
    expect(states(options, "14").every((s) => s.state === "locked")).toBe(true);
  });

  it("the placement check is the first item of the start step until it is done", () => {
    const shown = states({ startUnit: 1, done: new Set(), showDiagnostic: true }, "1");
    expect(shown[0].keys[0]).toBe("diag");
    expect(shown[0].total).toBe(stepOf(1, 1).items.length + 1);
    expect(states({ startUnit: 1, done: new Set(), showDiagnostic: false }, "1")[0].keys).not.toContain("diag");
    expect(states({ startUnit: 1, done: new Set(), showDiagnostic: true }, "2")[0].keys).not.toContain("diag");
  });

  it("all done and every milestone passed → no current step", () => {
    const done = unitsDone(1, UNITS);
    for (let m = 1; m <= 4; m++) done.add(milestoneItemKey(m));
    const milestones = [1, 2, 3, 4].map((m) => ({ m, passed: true, failures: [] }));
    expect(roadProgress({ startUnit: 1, done, showDiagnostic: false, milestones }).current).toBeNull();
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
