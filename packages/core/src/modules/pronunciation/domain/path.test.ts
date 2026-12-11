import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { PronItem } from "./grade";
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
