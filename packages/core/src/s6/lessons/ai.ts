// F5 `open` exercise: one AI check per answer. Server-only (uses askNow).
import { z } from "zod";
import { askNow, type JobHandler } from "../../ai/jobs";
import { NotFoundError } from "../../errors";
import { awardXpOnce } from "../../progress/service";
import { XP } from "../../progress/xp";
import type { UserContext } from "../../user-context";
import { flattenSteps, lessonByCode } from "./catalog";

export type LessonCheckResult = { ok: boolean; feedback_vi: string; better: string };

export const lessonCheck: JobHandler<{ task: string; answer: string }, LessonCheckResult> = {
  kind: "lesson_check",
  schema: z.object({ ok: z.boolean(), feedback_vi: z.string(), better: z.string() }),
  build: ({ task, answer }) => ({
    model: "light",
    system:
      'You are a kind IELTS tutor for Vietnamese learners. Judge one short written answer against the task. Return JSON {"ok": true when the answer does what the task asks and has no serious mistake, "feedback_vi": 1-3 short sentences in Vietnamese saying what is good and what to fix, "better": one improved English version of the learner\'s answer}. Ignore small style choices.',
    prompt: JSON.stringify({ task, learnerAnswer: answer }),
  }),
};

/** Checks the learner's answer to an `open` exercise of a catalog lesson. */
export async function checkLessonAnswer(ctx: UserContext, input: { code: string; exerciseId: string; answer: string }) {
  const step = lessonByCode(input.code) && flattenSteps(lessonByCode(input.code)!).find((f) => f.step.id === input.exerciseId)?.step;
  if (!step || step.kind !== "open") throw new NotFoundError("Exercise not found");
  return askNow(lessonCheck, { task: step.task, answer: input.answer.trim().slice(0, 600) }, ctx.userId);
}

/** First finish of a lesson pays XP once; later finishes pay nothing (`awardXpOnce` looks up (kind, ref) first). */
export async function finishLesson(ctx: UserContext, code: string): Promise<{ xp: number }> {
  if (!lessonByCode(code)) throw new NotFoundError("Lesson not found");
  const paid = await awardXpOnce(ctx, "lesson_done", code);
  return { xp: paid ? XP.lesson_done : 0 };
}
