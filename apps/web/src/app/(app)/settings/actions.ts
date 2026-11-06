"use server";

import { revalidatePath } from "next/cache";
import { todayInTimezone } from "@exam-prep/shared";
import { addConsent, getProfile, updateProfile } from "@/lib/api";
import { addDays, toPatch, validateSettings, type SettingsDraft, type SettingsErrors } from "@/lib/settings";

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

/** Pause for 1, 7 or 30 days from today; `null` resumes. Returns the new `paused_until`. */
export async function pauseStudy(days: 1 | 7 | 30 | null): Promise<string | null> {
  const { timezone } = await getProfile();
  const until = days === null ? null : addDays(todayInTimezone(timezone), days);
  await updateProfile({ paused_until: until });
  revalidatePath("/", "layout");
  return until;
}

/** Switch on = agree to send voice to AI; off = withdraw. Both add a row to consents. */
export async function setVoiceConsent(granted: boolean): Promise<void> {
  await addConsent("voice", granted);
}
