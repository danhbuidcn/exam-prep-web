// Lesson catalog (F5). Pure and static: the browser may import this file.
import { TASK1_LESSONS } from "./content-task1";
import { SKILL_LESSONS } from "./content-skills";
import { W2_LESSONS } from "./content-writing-task2";
import type { LessonExercise, FlatStep, Lesson, LessonCriterion, LessonTab } from "./types";

export const LESSONS: readonly Lesson[] = [...W2_LESSONS, ...TASK1_LESSONS, ...SKILL_LESSONS];

export const lessonByCode = (code: string): Lesson | undefined => LESSONS.find((l) => l.code === code);

export const lessonsForTab = (tab: LessonTab): Lesson[] => LESSONS.filter((l) => l.tab === tab);

export const lessonsForCriterion = (criterion: LessonCriterion): Lesson[] => LESSONS.filter((l) => l.criteria.includes(criterion));

/** All steps in reading order, each with its section index. */
export function flattenSteps(lesson: Lesson): FlatStep[] {
  const out: FlatStep[] = [];
  lesson.sections.forEach((section, s) => section.steps.forEach((step) => out.push({ index: out.length, section: s, step })));
  return out;
}

export const isExercise = (step: FlatStep["step"]): step is LessonExercise => step.kind !== "teach";

export const exerciseCount = (lesson: Lesson): number => flattenSteps(lesson).filter((f) => isExercise(f.step)).length;

/** The lesson after `code` in catalog order within the same tab, if any. */
export function nextLesson(code: string): Lesson | undefined {
  const cur = lessonByCode(code);
  if (!cur) return undefined;
  const same = lessonsForTab(cur.tab);
  return same[same.indexOf(cur) + 1];
}
