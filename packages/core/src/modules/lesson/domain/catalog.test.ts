import { describe, expect, it } from "vitest";
import { LESSON_TABS } from "./types";
import { lessonsIn, exerciseCount, flattenSteps, lessonByCode, lessonsForCriterion, lessonsForTab, nextLesson } from "./catalog";
import { gradeChoice, gradeLessonDictation, gradeShort } from "./grade";

describe("lesson catalog", () => {
  it("has at least one lesson per tab and two for Writing Task 2", () => {
    for (const tab of LESSON_TABS) expect(lessonsForTab(tab).length).toBeGreaterThanOrEqual(1);
    expect(lessonsForTab("w2").length).toBeGreaterThanOrEqual(2);
  });
  it("has unique lesson codes and step ids", () => {
    expect(new Set(lessonsIn().map((l) => l.code)).size).toBe(lessonsIn().length);
    for (const l of lessonsIn()) {
      const ids = flattenSteps(l).map((f) => f.step.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it("gives each lesson 2-3 sections that each end up with an exercise", () => {
    for (const l of lessonsIn()) {
      expect(l.sections.length).toBeGreaterThanOrEqual(2);
      expect(l.sections.length).toBeLessThanOrEqual(3);
      expect(l.goals.length).toBeGreaterThan(0);
      for (const s of l.sections) expect(s.steps.some((st) => st.kind !== "teach")).toBe(true);
      expect(exerciseCount(l)).toBeGreaterThan(0);
    }
  });
  it("has self-consistent exercises (the answers we show pass our own grading)", () => {
    for (const l of lessonsIn()) {
      for (const { step } of flattenSteps(l)) {
        if (step.kind === "choice") {
          expect(step.answer).toBeLessThan(step.options.length);
          expect(gradeChoice(step, step.answer)).toBe(true);
        }
        if (step.kind === "short") for (const a of step.accepted) expect(gradeShort(step, a)).toBe(true);
        if (step.kind === "dictation") expect(gradeLessonDictation(step, step.sentence).ok).toBe(true);
      }
    }
  });
  it("finds lessons by code, criterion and order", () => {
    expect(lessonByCode("w2-intro")?.title).toContain("paraphrase");
    expect(lessonByCode("nope")).toBeUndefined();
    expect(lessonsForCriterion("coherence").map((l) => l.code)).toContain("w2-coherence");
    expect(nextLesson("w2-intro")?.code).toBe("w2-coherence");
    expect(nextLesson("w2-coherence")).toBeUndefined();
  });
});
