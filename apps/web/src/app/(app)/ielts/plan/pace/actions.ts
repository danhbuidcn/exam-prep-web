"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { updateProfile } from "@/lib/api";

/** Saves the pace; the road screens read it, so they are refreshed. */
export async function savePaceAction(pace: number): Promise<boolean> {
  if (pace !== 12 && pace !== 9 && pace !== 6) return false;
  try {
    await updateProfile({ road_pace: pace });
  } catch (e) {
    unstable_rethrow(e);
    return false;
  }
  revalidatePath("/ielts/plan", "layout");
  return true;
}
