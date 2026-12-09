"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { callApi } from "@/shared/server";

export async function markNotificationsReadAction(): Promise<boolean> {
  try {
    await callApi("POST", "/me/notifications/read");
    revalidatePath("/", "layout");
    return true;
  } catch (e) {
    unstable_rethrow(e);
    return false;
  }
}
