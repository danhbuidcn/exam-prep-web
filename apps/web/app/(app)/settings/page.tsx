import { getAiUsage, getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { toProgram } from "@/lib/nav";
import { SettingsForm } from "@/app/(app)/settings/settings-form";

export default async function SettingsPage() {
  const [profile, usage] = await Promise.all([getProfile(), getAiUsage()]);
  return (
    <SettingsForm
      profile={profile}
      usage={usage}
      locale={toLocale(profile.locale)}
      program={toProgram(profile.program)}
    />
  );
}
