"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { callApi } from "@/shared/server";

export async function regeneratePlanAction(): Promise<{ ok: boolean }> {
  try {
    await callApi("POST", "/ielts/plan/regenerate");
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false };
  }
  revalidatePath("/ielts/plan");
  revalidatePath("/ielts/dashboard");
  return { ok: true };
}
