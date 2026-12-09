"use server";

import { revalidatePath } from "next/cache";
import type { AttemptAnswers } from "@exam-prep/shared";
import type { TestRow } from "@exam-prep/core";
import { getIeltsAttemptTest, saveIeltsAttempt, submitIeltsAttempt } from "@/shared/server";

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
    revalidatePath("/", "layout");
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function getAttemptTestAction(attemptId: string): Promise<TestRow | null> {
  try {
    return await getIeltsAttemptTest(attemptId);
  } catch {
    return null;
  }
}
