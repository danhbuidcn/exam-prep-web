"use server";

import { revalidatePath } from "next/cache";
import { todayInTimezone } from "@exam-prep/shared";
import { addConsent, updateProfile } from "@/shared/server";
import { toPatch, validateSettings, type SettingsDraft, type SettingsErrors } from "../model/settings-validation";

export type SaveResult = { errors?: SettingsErrors; failed?: boolean };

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

export async function setVoiceConsent(granted: boolean): Promise<void> {
  await addConsent("voice", granted);
}
