"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { discardIeltsAttempt, setIeltsReason, startExamApi } from "@/lib/api";

/** "Start over": deletes the unfinished attempt. */
export async function discardAttemptAction(attemptId: string): Promise<void> {
  await discardIeltsAttempt(attemptId);
  revalidatePath("/ielts/mock-tests");
}

/** The learner changes why a question was lost (null = back to the guess). */
export async function setReasonAction(attemptId: string, questionId: string, reason: string | null): Promise<void> {
  await setIeltsReason(attemptId, questionId, reason);
  revalidatePath("/ielts/error-log");
}

/** "Start exam": creates (or resumes) the exam, then opens it. */
export async function startExamAction(series: string, module: string): Promise<void> {
  const exam = await startExamApi(series, module);
  redirect(`/ielts/exam/run/${exam.id}`);
}
