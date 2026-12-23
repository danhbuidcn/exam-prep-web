import { getAiUsage, getProfile, getWebVersion } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { toProgram } from "@/shared/config";
import { SettingsForm } from "./settings-form";

export async function SettingsPage() {
  const [profile, usage, webVersion] = await Promise.all([getProfile(), getAiUsage(), getWebVersion()]);
  return (
    <SettingsForm
      profile={profile}
      usage={usage}
      locale={toLocale(profile.locale)}
      program={toProgram(profile.program)}
      webVersion={webVersion}
    />
  );
}
