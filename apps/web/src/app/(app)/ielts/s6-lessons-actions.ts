"use server";

import { revalidatePath } from "next/cache";
import { callApi } from "@/lib/api";

export type LessonCheckReply =
  | { status: "done"; result: { ok: boolean; feedback_vi: string; better: string } }
  | { status: "unavailable" | "quota" | "timeout" | "failed" };

const CODE = /^[a-z0-9-]{1,60}$/;

/** `open` exercise: one AI check of the learner's answer. */
export async function checkLessonAnswerAction(code: string, exerciseId: string, answer: string): Promise<LessonCheckReply> {
  if (!CODE.test(code) || !CODE.test(exerciseId)) throw new Error("Bad lesson id");
  return callApi<LessonCheckReply>("POST", "/ielts/lessons/check", { code, exerciseId, answer });
}

/** First finish of a lesson: the API pays +30 XP once and answers `{ xp }` (0 when paid before). */
export async function finishLessonAction(code: string): Promise<{ xp: number }> {
  if (!CODE.test(code)) throw new Error("Bad lesson id");
  const done = await callApi<{ xp: number }>("POST", `/ielts/lessons/${code}/done`);
  revalidatePath("/", "layout"); // XP and lesson state changed: drop every cached page
  return done;
}
