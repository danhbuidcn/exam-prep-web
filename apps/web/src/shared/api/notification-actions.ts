"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { callApi } from "@/shared/server";

export async function markNotificationsReadAction(id?: string): Promise<boolean> {
  try {
    await callApi("POST", id ? `/me/notifications/read?id=${encodeURIComponent(id)}` : "/me/notifications/read");
    revalidatePath("/", "layout");
    return true;
  } catch (e) {
    unstable_rethrow(e);
    return false;
  }
}
