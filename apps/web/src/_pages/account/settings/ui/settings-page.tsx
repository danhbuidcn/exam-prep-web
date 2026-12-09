import { getAiUsage, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { toProgram } from "@/shared/config";
import { SettingsForm } from "./settings-form";

export async function SettingsPage() {
  const [profile, usage] = await Promise.all([getProfile(), getAiUsage()]);
  return <SettingsForm profile={profile} usage={usage} locale={toLocale(profile.locale)} program={toProgram(profile.program)} />;
}
