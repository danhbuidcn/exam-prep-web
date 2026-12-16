import { redirect } from "next/navigation";
import { todayInTimezone } from "@exam-prep/shared";
import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { LocaleGate } from "@/shared/ui";
import { Wizard } from "./onboarding-wizard";

export async function OnboardingPage() {
  const profile = await getProfile();
  if (profile.onboarded_at) redirect(profile.program === "ielts" ? "/ielts/plan/today" : `/${profile.program}/dashboard`);
  const locale = toLocale(profile.locale);
  return (
    <LocaleGate locale={locale}>
      <Wizard
        locale={locale}
        initialName={profile.display_name ?? ""}
        daysPerWeek={profile.days_per_week}
        today={todayInTimezone(profile.timezone)}
      />
    </LocaleGate>
  );
}
