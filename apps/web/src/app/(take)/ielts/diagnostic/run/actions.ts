"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { DoneTestlet, NextTestlet, PlacementOutcome, PlacementSkill } from "@exam-prep/core";
import { callApi } from "@/lib/api";

/** Next testlet of a skill; `null` when the call failed (the runner offers "Try again"). */
export async function nextTestletAction(skill: PlacementSkill, done: DoneTestlet[]): Promise<NextTestlet | null> {
  try {
    return await callApi<NextTestlet>("POST", "/ielts/diagnostic/next", { skill, done });
  } catch (e) {
    // An expired session redirects to /login: let that through.
    unstable_rethrow(e);
    return null;
  }
}

export async function finishPlacementAction(input: Record<PlacementSkill, DoneTestlet[]>): Promise<PlacementOutcome | null> {
  try {
    const outcome = await callApi<PlacementOutcome>("POST", "/ielts/diagnostic/finish", input);
    revalidatePath("/ielts/dashboard");
    return outcome;
  } catch (e) {
    // An expired session redirects to /login: let that through.
    unstable_rethrow(e);
    return null;
  }
}
