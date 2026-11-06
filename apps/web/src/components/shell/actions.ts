"use server";

import { revalidatePath } from "next/cache";
import { updateProfile } from "@/lib/profile/repo";

export async function setProgramAction(program: "ielts" | "toeic") {
  await updateProfile({ program });
}

export async function setThemeAction(theme: "system" | "light" | "dark") {
  await updateProfile({ theme });
}

export async function setLocaleAction(locale: "vi" | "en") {
  await updateProfile({ locale });
  revalidatePath("/", "layout");
}
