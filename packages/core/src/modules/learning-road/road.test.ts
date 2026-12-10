import { describe, expect, it } from "vitest";
import {
  MAIN_QUESTION_TYPES,
  MILESTONE_UNITS,
  PENDING_SCREEN_KINDS,
  ROAD_ENABLED_KINDS,
  buildItems,
  grammarOfUnit,
  questionTypeOfUnit,
  STEPS_PER_UNIT,
  UNITS,
  UNIT_TOPICS,
  milestoneOfUnit,
  stepOf,
  startUnitFromSurvey,
  stepsOf,
  tierOfUnit,
} from "./curriculum/index";
import { evaluateMilestone, milestoneItemKey, retryStepsOf } from "./milestone";
import { findStep, roadProgress, streakOf, type RoadOptions } from "./progress";

describe("curriculum", () => {
  it("has 46 units with a topic each and 10 steps per unit", () => {
    expect(UNIT_TOPICS).toHaveLength(UNITS);
    expect(new Set(UNIT_TOPICS).size).toBe(UNITS);
    expect(stepsOf(1)).toHaveLength(STEPS_PER_UNIT);
    expect(stepsOf(46).map((s) => s.no)).toEqual(Array.from({ length: 10 }, (_, i) => 451 + i));
  });

  it("maps units to tiers and milestones", () => {
    expect([1, 2, 3, 12, 13, 28, 29, 46].map(tierOfUnit)).toEqual([
      "pre",
      "pre",
      "foundation",
      "foundation",
      "format",
      "format",
      "precision",
      "precision",
    ]);
    expect([1, 12, 13, 28, 29, 37, 38, 46].map(milestoneOfUnit)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(MILESTONE_UNITS).toEqual([12, 28, 37, 46]);
  });

  it("step 9 is the review, step 10 the unit check", () => {
    const steps = stepsOf(5);
    expect(steps[8].type).toBe("review");
    expect(steps[9].type).toBe("check");
    expect(steps[9].items.map((i) => i.planned)).toContain("foundation_check");
    expect(stepsOf(20)[9].items.map((i) => i.kind)).toContain("weekly_check");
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

  it("item keys are unique and fit the stored key pattern", () => {
    const keys: string[] = [];
    for (let unit = 1; unit <= UNITS; unit++) for (const step of stepsOf(unit)) for (const item of step.items) keys.push(item.key);
    for (const step of retryStepsOf(2, 3, { skills: ["w", "s"], words: true })) for (const item of step.items) keys.push(item.key);
    keys.push(milestoneItemKey(4));
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys)
      expect(key).toMatch(/^(diag|u[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2}|m[1-4]c1|m[1-4]r[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2})$/);
  });

  it("higher tiers practise more Reading and Listening", () => {
    const count = (unit: number) =>
      stepsOf(unit)
        .flatMap((s) => s.items)
        .filter((i) => i.kind === "reading" || i.kind === "listening").length;
    expect(count(1)).toBe(0);
    expect(count(20)).toBeGreaterThan(count(5));
  });
});

describe("tiered content (F11 Nội dung theo tầng)", () => {
  const kinds = (unit: number, field: "kind" | "planned" = "kind") => stepsOf(unit).flatMap((s) => s.items.map((i) => i[field]));
  const IELTS_KINDS = ["reading", "listening", "writing_t1", "writing_t2", "weekly_check"];

  it("units 1–12 have no IELTS question types and no full Writing tasks", () => {
    for (let unit = 1; unit <= 12; unit++) {
      for (const kind of kinds(unit)) expect(IELTS_KINDS).not.toContain(kind);
      for (const kind of kinds(unit, "planned")) expect(IELTS_KINDS).not.toContain(kind);
    }
  });

  it("pre-IELTS has pronunciation in every learning step, foundation in every second one", () => {
    const pron = (unit: number) =>
      stepsOf(unit)
        .slice(0, 8)
        .map((s) => s.items.some((i) => i.planned === "pronunciation"));
    expect(pron(1)).toEqual(Array(8).fill(true));
    expect(pron(5)).toEqual([true, false, true, false, true, false, true, false]);
    expect(pron(13).some(Boolean)).toBe(false);
  });

  it("foundation writes sentences in units 3–7, a paragraph in 8–12", () => {
    expect(kinds(3)).toContain("writing_sentence");
    expect(kinds(7)).toContain("writing_sentence");
    expect(kinds(7)).not.toContain("writing_paragraph");
    expect(kinds(8)).toContain("writing_paragraph");
    expect(kinds(12)).not.toContain("writing_sentence");
    expect(kinds(2)).not.toContain("writing_sentence");
  });

  it("each foundation unit has one grammar topic in the F11 order", () => {
    expect(grammarOfUnit(2)).toBeNull();
    expect(grammarOfUnit(3)?.slug).toBe("word-classes");
    expect(grammarOfUnit(10)?.slug).toBe("passive");
    expect(grammarOfUnit(12)?.slug).toBe("complex");
    expect(grammarOfUnit(13)).toBeNull();
  });

  it("each format unit practises its main question type", () => {
    expect(MAIN_QUESTION_TYPES).toHaveLength(16);
    expect(questionTypeOfUnit(12)).toBeNull();
    expect(questionTypeOfUnit(14)).toMatchObject({ skill: "reading", slug: "true_false_not_given" });
    expect(questionTypeOfUnit(29)).toBeNull();
    for (let unit = 13; unit <= 28; unit++) {
      const main = questionTypeOfUnit(unit)!;
      const practice = stepsOf(unit)
        .slice(0, 9)
        .flatMap((s) => s.items)
        .filter((i) => i.kind === "reading" || i.kind === "listening");
      expect(practice.length).toBeGreaterThanOrEqual(8);
      for (const item of practice) expect(item).toMatchObject({ kind: main.skill, questionType: main.slug });
      expect(stepOf(unit, 1).items.map((i) => i.planned)).toContain("question_type_lesson");
    }
    expect(kinds(20)).toEqual(expect.arrayContaining(["writing_t1", "writing_t2"]));
  });

  it("precision puts Writing and Speaking on the road", () => {
    expect(kinds(30)).toEqual(expect.arrayContaining(["writing_t1", "writing_t2", "speaking", "reading", "listening"]));
  });

  it("a kind with no screen keeps its place and takes a kind not in the step yet", () => {
    for (const kind of PENDING_SCREEN_KINDS) expect(ROAD_ENABLED_KINDS).not.toContain(kind);
    const items = buildItems(1, 2, [
      ["vocab_review", 10],
      ["listening_graded", 20],
      ["dictation", 15],
      ["pronunciation", 15],
    ]);
    expect(items.map((i) => i.key)).toEqual(["u1s2i1", "u1s2i2", "u1s2i3", "u1s2i4"]);
    expect(items.map((i) => i.kind)).toEqual(["vocab_review", "vocab_new", "dictation", "grammar"]);
    expect(items.map((i) => i.planned)).toEqual(["vocab_review", "listening_graded", "dictation", "pronunciation"]);
    const later = buildItems(
      1,
      2,
      [
        ["vocab_review", 10],
        ["listening_graded", 20],
      ],
      [...ROAD_ENABLED_KINDS, "listening_graded"],
    );
    expect(later[1]).toMatchObject({ key: "u1s2i2", kind: "listening_graded", skill: "l" });
  });
});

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

describe("startUnitFromSurvey (self-reported band → first unit)", () => {
  it.each([
    [null, 1],
    [3.5, 1],
    [3.99, 1],
    [4, 3],
    [4.25, 3],
    [4.5, 7],
    [5, 13],
    [5.5, 21],
    [6, 29],
    [6.5, 38],
    [9, 38],
  ])("band %s → unit %s", (band, unit) => {
    expect(startUnitFromSurvey(band)).toBe(unit);
  });
});
