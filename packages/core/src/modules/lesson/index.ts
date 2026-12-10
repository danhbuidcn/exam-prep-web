import { askNow } from "../../platform/ai/ai-jobs";
import type { UserContext } from "../../platform/user-context";
import { XP, awardXpOnce } from "../progress";
import * as practice from "./application/practice-lesson";
import { lessonCheck } from "./infrastructure/ai-lesson-check";

export * from "./domain/types";
export * from "./domain/grade";
export * from "./domain/catalog";
export type { LessonCheckResult } from "./domain/lesson-repository";
export { lessonCheck } from "./infrastructure/ai-lesson-check";

export const checkLessonAnswer = (ctx: UserContext, input: { code: string; exerciseId: string; answer: string }) =>
  askNow(lessonCheck, practice.openAnswerRequest(input), ctx.userId);
export const finishLesson = (ctx: UserContext, code: string) =>
  practice.finishLesson({ awardLessonOnce: async (ref) => ((await awardXpOnce(ctx, "lesson_done", ref)) ? XP.lesson_done : 0) }, code);
