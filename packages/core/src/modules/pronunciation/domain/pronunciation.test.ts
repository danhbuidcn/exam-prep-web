import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  correctAnswer,
  gradeItem,
  gradeSay,
  groupLetters,
  itemForLearner,
  itemLabel,
  normalizeWords,
  scorePercent,
  type PronItem,
} from "./grade";
import {
  composeReview,
  currentStep,
  nextStepOf,
  PRON_PLANNED_STEPS,
  reviewCardSteps,
  stepStates,
  unitStepCounts,
  type PronStepInfo,
} from "./path";
import { SOUNDS } from "./sounds";

const unitsDir = path.resolve(__dirname, "../../../../../../content/pronunciation/units");
const units = readdirSync(unitsDir)
  .filter((f) => /^unit-\d\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(path.join(unitsDir, f), "utf8")) as { unit: number; steps: { no: number; items: PronItem[] }[] });
const allItems = units.flatMap((u) => u.steps.flatMap((s) => s.items ?? []));

describe("F8 grading", () => {
  it("every item of the unit files grades its own answer right", () => {
    expect(allItems.length).toBeGreaterThan(50);
    for (const item of allItems.filter((i) => i.type !== "say"))
      expect(gradeItem(item, correctAnswer(item)), JSON.stringify(item)).toBe(true);
  });

  it("a wrong option is wrong", () => {
    for (const item of allItems.filter((i) => Array.isArray(i.options) && i.type !== "pair")) {
      const wrong = (item.options as string[]).find((o) => o !== item.answer)!;
      expect(gradeItem(item, wrong)).toBe(false);
    }
  });

  it("group needs exactly the letters of the sound", () => {
    const item: PronItem = {
      type: "group",
      word: "through",
      parts: [
        ["th", "/θ/"],
        ["r", "/r/"],
        ["ough", "/uː/"],
      ],
      target: 2,
      why: ".",
    };
    expect(groupLetters(item)).toEqual([3, 4, 5, 6]);
    expect(gradeItem(item, [6, 5, 4, 3])).toBe(true);
    expect(gradeItem(item, [3, 4])).toBe(false);
    expect(gradeItem(item, [2, 3, 4, 5, 6])).toBe(false);
    expect(gradeItem(item, [3, 3, 4, 5])).toBe(false);
  });

  it("silent accepts any silent letter, stress the stressed syllable", () => {
    const silent: PronItem = { type: "silent", word: "knight", ipa: "/naɪt/", silent: [0, 3, 4], why: "." };
    expect(gradeItem(silent, 3)).toBe(true);
    expect(gradeItem(silent, 1)).toBe(false);
    const stress: PronItem = { type: "stress", word: "record (động từ)", syllables: ["re", "cord"], ipa: "/rɪˈkɔːd/", answer: 1, why: "." };
    expect(gradeItem(stress, 1)).toBe(true);
    expect(gradeItem(stress, 0)).toBe(false);
  });

  it("sort needs every word in its bin", () => {
    const item: PronItem = {
      type: "sort",
      prompt: ".",
      bins: ["s", "z", "ɪz"],
      words: [
        ["cats", "s"],
        ["dogs", "z"],
        ["buses", "ɪz"],
      ],
      why: ".",
    };
    expect(gradeItem(item, ["s", "z", "ɪz"])).toBe(true);
    expect(gradeItem(item, ["z", "z", "ɪz"])).toBe(false);
    expect(gradeItem(item, ["s", "z"])).toBe(false);
  });

  it("typed words ignore case, spaces and accept spellings", () => {
    const item: PronItem = { type: "ipa-word", ipa: "/θɪŋk/", typed: true, answer: "think", accept: ["thinks"], why: "." };
    expect(gradeItem(item, "  Think ")).toBe(true);
    expect(gradeItem(item, "thinks")).toBe(true);
    expect(gradeItem(item, "thing")).toBe(false);
    expect(gradeItem(item, 3)).toBe(false);
  });

  it("a skip is always wrong", () => {
    for (const item of allItems.slice(0, 5)) expect(gradeItem(item, { skip: true })).toBe(false);
  });

  it("say passes when the word is heard, with homophones", () => {
    const item: PronItem = { type: "say", word: "record (danh từ)", ipa: "/ˈrekɔːd/", accept: ["records"], why: "." };
    expect(gradeSay(item, " Record.")).toBe(true);
    expect(gradeSay(item, "I said records")).toBe(true);
    expect(gradeSay(item, "reward")).toBe(false);
    expect(gradeSay({ type: "say", word: "an apple", ipa: "/ən ˈæpl/", why: "." }, "An apple!")).toBe(true);
    expect(normalizeWords("They’re  LATE.")).toBe("they're late");
  });

  it("the learner's copy has no answer", () => {
    for (const item of allItems) {
      const view = itemForLearner(item) as Record<string, unknown>;
      for (const key of ["answer", "why", "silent", "target", "parts", "reveal", "accept", "say_ipa"])
        expect(view[key], `${item.type}.${key}`).toBeUndefined();
      if (item.type === "count" || item.type === "silent" || item.type === "stress") expect(view.ipa).toBeUndefined();
    }
    const group = itemForLearner({
      type: "group",
      word: "ship",
      parts: [
        ["sh", "/ʃ/"],
        ["i", "/ɪ/"],
        ["p", "/p/"],
      ],
      target: 0,
      why: ".",
    });
    expect(group).toEqual({ type: "group", word: "ship", sound: "/ʃ/" });
  });

  it("labels and percent", () => {
    expect(
      itemLabel({ type: "hear-ipa", say: "city", reveal: "city /ˈsɪti/", prompt: ".", options: ["/k/", "/s/"], answer: "/s/", why: "." }),
    ).toBe("city");
    expect(itemLabel({ type: "stress", word: "record (động từ)", syllables: ["re", "cord"], answer: 1, ipa: "/rɪˈkɔːd/", why: "." })).toBe(
      "record",
    );
    expect(
      itemLabel({
        type: "spell",
        say: ".",
        sentence: ["Put it over ", "___", "."],
        options: ["there", "their"],
        answer: "there",
        why: ".",
      }),
    ).toBe("Put it over there.");
    expect(scorePercent(7, 8)).toBe(88);
    expect(scorePercent(6, 8)).toBe(75);
    expect(scorePercent(0, 0)).toBe(100);
  });
});

describe("F8 path", () => {
  const steps: PronStepInfo[] = [
    { code: "s0-1", unitNo: 0, stepNo: 1, kind: "learn" },
    { code: "s0-2", unitNo: 0, stepNo: 2, kind: "check" },
    { code: "s1-1", unitNo: 1, stepNo: 1, kind: "review" },
    { code: "s1-2", unitNo: 1, stepNo: 2, kind: "learn" },
  ];
  const row = (code: string, pct: number, passed: boolean) => ({
    step_code: code,
    best_percent: pct,
    last_percent: pct,
    passed_at: passed ? "2026-11-20T00:00:00Z" : null,
  });

  it("a new learner is on the first step, the rest locked", () => {
    const states = stepStates(steps, []);
    expect([...states.values()].map((s) => s.state)).toEqual(["current", "locked", "locked", "locked"]);
    expect(currentStep(steps, states)?.code).toBe("s0-1");
  });

  it("passing opens the next step, across units; a failed try keeps the step current with its percent", () => {
    const states = stepStates(steps, [row("s0-1", 90, true), row("s0-2", 63, false)]);
    expect(states.get("s0-1")).toMatchObject({ state: "done", best: 90 });
    expect(states.get("s0-2")).toMatchObject({ state: "current", last: 63 });
    const later = stepStates(steps, [row("s0-1", 90, true), row("s0-2", 85, true)]);
    expect(currentStep(steps, later)?.code).toBe("s1-1");
    expect(nextStepOf(steps, "s0-2")?.code).toBe("s1-1");
    expect(nextStepOf(steps, "s1-2")).toBeNull();
    expect(
      currentStep(
        steps,
        stepStates(
          steps,
          steps.map((s) => row(s.code, 100, true)),
        ),
      ),
    ).toBeNull();
  });

  it("units without content use the planned step count", () => {
    expect(unitStepCounts(steps)).toEqual([2, 2, ...PRON_PLANNED_STEPS.slice(2)]);
    expect(PRON_PLANNED_STEPS.reduce((a, b) => a + b, 0)).toBe(60);
  });

  it("review takes mistakes first, then tops up to 8 from the unit check", () => {
    const check = Array.from({ length: 10 }, (_, i) => `c${i}`);
    expect(composeReview(["m1", "m2"], [], check)).toEqual(["m1", "m2", "c0", "c1", "c2", "c3", "c4", "c5"]);
    expect(
      composeReview(
        Array.from({ length: 12 }, (_, i) => `m${i}`),
        [],
        check,
      ),
    ).toHaveLength(10);
    expect(composeReview(["c1"], ["o1"], check)).toEqual(["c1", "o1", "c0", "c2", "c3", "c4", "c5", "c6"]);
    expect(composeReview([], [], [])).toEqual([]);
  });

  it("review cards come from the steps with most mistakes", () => {
    expect(reviewCardSteps(["s0-1", "s0-2", "s0-3"], ["s0-3", "s0-3", "s0-2", "s0-7"])).toEqual(["s0-3", "s0-2"]);
    expect(reviewCardSteps(["s0-1", "s0-2", "s0-3"], [])).toEqual(["s0-1", "s0-2"]);
  });
});

describe("F8 sounds", () => {
  it("44 sounds: 12 single vowels, 8 diphthongs, 24 consonants, numbered 1–44", () => {
    expect(SOUNDS).toHaveLength(44);
    expect(SOUNDS.filter((s) => s.family === "vowel")).toHaveLength(12);
    expect(SOUNDS.filter((s) => s.family === "diph")).toHaveLength(8);
    expect(SOUNDS.filter((s) => s.family === "cons")).toHaveLength(24);
    expect(SOUNDS.map((s) => s.no)).toEqual(Array.from({ length: 44 }, (_, i) => i + 1));
    expect(new Set(SOUNDS.map((s) => s.ipa)).size).toBe(44);
  });
});
