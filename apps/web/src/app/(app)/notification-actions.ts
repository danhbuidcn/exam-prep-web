"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { callApi } from "@/lib/api";

/** "Mark all as read" for notes stored on the server; the layout (avatar badge) re-renders with the new count. */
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
