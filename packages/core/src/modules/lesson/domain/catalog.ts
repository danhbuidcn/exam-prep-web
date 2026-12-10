import { lessonContent, type Locale } from "@exam-prep/i18n";
import type { LessonExercise, FlatStep, Lesson, LessonCriterion, LessonTab } from "./types";

export const lessonsIn = (locale: Locale = "vi"): readonly Lesson[] => lessonContent(locale);

export const lessonByCode = (code: string, locale: Locale = "vi"): Lesson | undefined => lessonsIn(locale).find((l) => l.code === code);

export const lessonsForTab = (tab: LessonTab, locale: Locale = "vi"): Lesson[] => lessonsIn(locale).filter((l) => l.tab === tab);

export const lessonsForCriterion = (criterion: LessonCriterion, locale: Locale = "vi"): Lesson[] =>
  lessonsIn(locale).filter((l) => l.criteria.includes(criterion));

export function flattenSteps(lesson: Lesson): FlatStep[] {
  const out: FlatStep[] = [];
  lesson.sections.forEach((section, s) => section.steps.forEach((step) => out.push({ index: out.length, section: s, step })));
  return out;
}

export const isExercise = (step: FlatStep["step"]): step is LessonExercise => step.kind !== "teach";

export const exerciseCount = (lesson: Lesson): number => flattenSteps(lesson).filter((f) => isExercise(f.step)).length;

export function nextLesson(code: string, locale: Locale = "vi"): Lesson | undefined {
  const cur = lessonByCode(code, locale);
  if (!cur) return undefined;
  const same = lessonsForTab(cur.tab, locale);
  return same[same.indexOf(cur) + 1];
}
