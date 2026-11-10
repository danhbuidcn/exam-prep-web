"use server";

import { revalidatePath } from "next/cache";
import { discardIeltsAttempt } from "@/lib/api";

/** "Start over": deletes the unfinished attempt. */
export async function discardAttemptAction(attemptId: string): Promise<void> {
  await discardIeltsAttempt(attemptId);
  revalidatePath("/ielts/mock-tests");
}
