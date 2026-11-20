import { describe, expect, it } from "vitest";
import {
  MAIN_QUESTION_TYPES,
  MILESTONE_UNITS,
  PENDING_SCREEN_KINDS,
  ROAD_ENABLED_KINDS,
  buildItems,
  grammarOfUnit,
  questionTypeOfUnit, STEPS_PER_UNIT, UNITS, UNIT_TOPICS,
  itemKey,
  milestoneOfUnit,
  parseItemKey,
  stepOf,
  stepsOf,
  tierOfUnit,
} from "./curriculum";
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
    const pron = (unit: number) => stepsOf(unit).slice(0, 8).map((s) => s.items.some((i) => i.planned === "pronunciation"));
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
      const practice = stepsOf(unit).slice(0, 9).flatMap((s) => s.items).filter((i) => i.kind === "reading" || i.kind === "listening");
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
    const items = buildItems(1, 2, [["vocab_review", 10], ["listening_graded", 20], ["dictation", 15], ["pronunciation", 15]]);
    expect(items.map((i) => i.key)).toEqual(["u1s2i1", "u1s2i2", "u1s2i3", "u1s2i4"]);
    expect(items.map((i) => i.kind)).toEqual(["vocab_review", "vocab_new", "dictation", "grammar"]);
    expect(items.map((i) => i.planned)).toEqual(["vocab_review", "listening_graded", "dictation", "pronunciation"]);
    // Once the screen is there the kind shows as planned, with the same key.
    const later = buildItems(1, 2, [["vocab_review", 10], ["listening_graded", 20]], [...ROAD_ENABLED_KINDS, "listening_graded"]);
    expect(later[1]).toMatchObject({ key: "u1s2i2", kind: "listening_graded", skill: "l" });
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
