"use server";

import type { AttemptAnswers } from "@exam-prep/shared";
import { saveIeltsAttempt, submitIeltsAttempt } from "@/lib/api";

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
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
