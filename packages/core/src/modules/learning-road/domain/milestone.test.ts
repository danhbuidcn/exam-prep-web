import { describe, expect, it } from "vitest";
import { ROAD_ENABLED_KINDS, stepsOf } from "./curriculum/index";
import { evaluateMilestone, retryStepsOf } from "./milestone";
import { findStep, roadProgress } from "./progress";

describe("milestone check (F11 Kiểm tra mốc)", () => {
  const unitsDone = (from: number, to: number) => {
    const keys = new Set<string>();
    for (let unit = from; unit <= to; unit++) for (const step of stepsOf(unit)) for (const item of step.items) keys.add(item.key);
    return keys;
  };

  it("the trophy is an 11th step after the last unit of each milestone, current once the 10 steps are done", () => {
    const progress = roadProgress({ startUnit: 3, done: unitsDone(3, 12), showDiagnostic: false });
    const unit12 = progress.segments.find((s) => s.segment.key === "12")!;
    expect(unit12.steps).toHaveLength(11);
    expect(progress.current?.step).toMatchObject({ type: "milestone", milestone: 1, segment: "12" });
    expect(progress.current?.keys).toEqual(["m1c1"]);
    expect(progress.segments.find((s) => s.segment.key === "13")!.steps.every((s) => s.state === "locked")).toBe(true);
    expect(progress.segments.find((s) => s.segment.key === "13")!.steps).toHaveLength(10);
  });

  it("a failed check inserts a retry unit right after the milestone; the trophy waits for a retake", () => {
    const done = unitsDone(3, 12).add("m1c1");
    const failures = [{ skills: ["w" as const], words: true }];
    const progress = roadProgress({ startUnit: 3, done, showDiagnostic: false, milestones: [{ m: 1, passed: false, failures }] });
    const keys = progress.segments.map((s) => s.segment.key);
    expect(keys.slice(keys.indexOf("12"), keys.indexOf("12") + 3)).toEqual(["12", "m1r1", "13"]);
    expect(progress.current?.step).toMatchObject({ segment: "m1r1", index: 1, retryOf: 1 });
    expect(findStep(progress, "m1c1")?.step).toMatchObject({ state: "done", redo: true });
    const retry = progress.segments.find((s) => s.segment.key === "m1r1")!.steps.map((s) => s.step);
    expect(retry.map((s) => s.type)).toEqual([...Array(8).fill("learn"), "review", "check"]);
    expect(retry[9].items.map((i) => i.kind)).toEqual(["vocab_review", "milestone_check"]);
    for (const step of retry.slice(0, 8)) expect(step.items.map((i) => i.kind)).toContain("vocab_new");
    expect(retry.flatMap((s) => s.items.map((i) => i.kind))).toContain("writing_paragraph");
    for (const step of retry) for (const item of step.items) expect(ROAD_ENABLED_KINDS).toContain(item.kind);
  });

  it("passing after a retry unit opens the next milestone's first unit", () => {
    const done = unitsDone(3, 12).add("m1c1");
    for (const step of retryStepsOf(1, 1, { skills: ["w"], words: false })) for (const item of step.items) done.add(item.key);
    const progress = roadProgress({
      startUnit: 3,
      done,
      showDiagnostic: false,
      milestones: [{ m: 1, passed: true, failures: [{ skills: ["w"], words: false }] }],
    });
    expect(progress.current?.step.no).toBe(121);
    expect(findStep(progress, "m1c1")?.step.redo).toBe(false);
  });

  it("later milestones practise IELTS tasks in the retry unit", () => {
    const kinds = retryStepsOf(2, 1, { skills: ["r", "w"], words: false }).flatMap((s) => s.items.map((i) => i.kind));
    expect(kinds).toEqual(expect.arrayContaining(["reading", "writing_t2"]));
    expect(kinds).not.toContain("vocab_new");
  });

  it("evaluates the 3 conditions and what a retry unit works on", () => {
    const bands = { r: 5.5, l: 6, w: 4, s: 5 };
    const fail = evaluateMilestone(1, 7, { overall: 5, bands, words: 2420 });
    expect(fail).toMatchObject({
      target: 5,
      floor: 4.5,
      wordsNeeded: 2500,
      overallOk: true,
      lowSkills: ["w"],
      wordsMissing: 80,
      passed: false,
      focus: { skills: ["w"], words: true },
    });
    const pass = evaluateMilestone(1, 7, { overall: 5.5, bands: { ...bands, w: 4.5 }, words: 2560 });
    expect(pass).toMatchObject({ passed: true, focus: { skills: [], words: false } });
    expect(evaluateMilestone(1, 7, { overall: 4.5, bands: { r: 4.5, l: 5, w: 4.5, s: 4.5 }, words: 3000 }).focus.skills).toHaveLength(2);
    expect(evaluateMilestone(2, 5.5, { overall: 5.5, bands: { r: 5, l: 5, w: 5, s: 5 }, words: 4000 })).toMatchObject({
      target: 5.5,
      passed: true,
    });
  });
});
