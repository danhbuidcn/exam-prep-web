"use server";

import { revalidatePath } from "next/cache";
import type { AttemptAnswers } from "@exam-prep/shared";
import type { TestRow } from "@exam-prep/core";
import { getIeltsAttemptTest, saveIeltsAttempt, submitIeltsAttempt } from "@/lib/api";

/** Keeps the answers on the server (when the learner leaves or switches part). Returns false if it failed. */
export async function saveAttemptAction(attemptId: string, answers: AttemptAnswers, elapsedSeconds: number): Promise<boolean> {
  try {
    await saveIeltsAttempt(attemptId, answers, elapsedSeconds);
    return true;
  } catch {
    return false;
  }
}

export async function submitAttemptAction(attemptId: string, answers: AttemptAnswers, elapsedSeconds: number): Promise<{ ok: boolean }> {
  try {
    await submitIeltsAttempt(attemptId, answers, elapsedSeconds);
    revalidatePath("/", "layout"); // progress, history and XP changed: drop every cached page
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

/** The test of an attempt (answers only if the learner chose instant feedback). The browser keeps the answer-free copy. */
export async function getAttemptTestAction(attemptId: string): Promise<TestRow | null> {
  try {
    return await getIeltsAttemptTest(attemptId);
  } catch {
    return null;
  }
}
