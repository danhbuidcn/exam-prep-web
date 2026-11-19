"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { callApi } from "@/lib/api";

/** "Update my plan": rebuilds the rest of this week from the newest bands. */
export async function regeneratePlanAction(): Promise<{ ok: boolean }> {
  try {
    await callApi("POST", "/ielts/plan/regenerate");
  } catch (e) {
    // An expired session redirects to /login: let that through.
    unstable_rethrow(e);
    return { ok: false };
  }
  revalidatePath("/ielts/plan");
  revalidatePath("/ielts/dashboard");
  return { ok: true };
}
