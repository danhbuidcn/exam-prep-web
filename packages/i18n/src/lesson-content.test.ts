import { describe, expect, it } from "vitest";
import { lessonContent } from "./lesson-content";
import type { Lesson, LessonStep } from "./lesson-types";

const answerKey = (step: LessonStep) => ({
  kind: step.kind,
  id: step.id,
  options: step.kind === "choice" ? step.options.length : undefined,
  answer: step.kind === "choice" ? step.answer : undefined,
  accepted: step.kind === "short" ? step.accepted : undefined,
  sentence: step.kind === "dictation" ? step.sentence : undefined,
  task: step.kind === "open" ? step.task : undefined,
  more: step.kind === "teach" ? (step.more?.length ?? 0) : undefined,
});

const shape = (lesson: Lesson) => ({
  code: lesson.code,
  tab: lesson.tab,
  level: lesson.level,
  minutes: lesson.minutes,
  criteria: lesson.criteria,
  goals: lesson.goals.length,
  sections: lesson.sections.map((section) => ({ id: section.id, steps: section.steps.map(answerKey) })),
});

describe("lesson content", () => {
  it("has the same lessons, steps and answers in English and Vietnamese", () => {
    expect(lessonContent("en").map(shape)).toEqual(lessonContent("vi").map(shape));
  });
});
