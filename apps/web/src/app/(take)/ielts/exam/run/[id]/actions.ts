"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { startExamSectionApi } from "@/lib/api";

/** Starts the clock of the next part of the exam. */
export async function startSectionAction(parentId: string): Promise<void> {
  await startExamSectionApi(parentId);
  revalidatePath(`/ielts/exam/run/${parentId}`);
  redirect(`/ielts/exam/run/${parentId}`);
}
