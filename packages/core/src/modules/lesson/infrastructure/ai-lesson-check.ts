import { z } from "zod";
import type { JobHandler } from "../../../platform/ai/ai-jobs";
import type { LessonCheckResult } from "../domain/lesson-repository";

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
