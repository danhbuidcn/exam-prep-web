import { AppError } from "@exam-prep/shared";
import { flattenSteps, lessonByCode } from "../domain/catalog";
import type { LessonXpAwarder } from "../domain/lesson-repository";

const ANSWER_CHARS = 600;

export function openAnswerRequest(input: { code: string; exerciseId: string; answer: string }) {
  const lesson = lessonByCode(input.code);
  const step = lesson && flattenSteps(lesson).find((flat) => flat.step.id === input.exerciseId)?.step;
  if (!step || step.kind !== "open") throw new AppError("exercise_not_found");
  return { task: step.task, answer: input.answer.trim().slice(0, ANSWER_CHARS) };
}

export async function finishLesson(xp: LessonXpAwarder, code: string): Promise<{ xp: number }> {
  if (!lessonByCode(code)) throw new AppError("lesson_not_found");
  return { xp: await xp.awardLessonOnce(code) };
}
