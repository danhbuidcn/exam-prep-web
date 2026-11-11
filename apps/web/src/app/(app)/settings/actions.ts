"use server";

import { revalidatePath } from "next/cache";
import { todayInTimezone } from "@exam-prep/shared";
import { addConsent, updateProfile } from "@/lib/api";
import { toPatch, validateSettings, type SettingsDraft, type SettingsErrors } from "@/lib/settings";

export type SaveResult = { errors?: SettingsErrors; failed?: boolean };

/** Checks the form again on the server, then saves it in one call. */
export async function saveSettings(draft: SettingsDraft): Promise<SaveResult> {
  const errors = validateSettings(draft, todayInTimezone());
  if (Object.keys(errors).length) return { errors };
  try {
    await updateProfile(toPatch(draft));
  } catch {
    return { failed: true };
  }
  revalidatePath("/", "layout");
  return {};
}

/** Switch on = agree to send voice to AI; off = withdraw. Both add a row to consents. */
export async function setVoiceConsent(granted: boolean): Promise<void> {
  await addConsent("voice", granted);
}
