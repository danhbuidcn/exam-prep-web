import { redirect } from "next/navigation";
import { todayInTimezone } from "@exam-prep/shared";
import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { Wizard } from "./onboarding-wizard";

export async function OnboardingPage() {
  const profile = await getProfile();
  if (profile.onboarded_at) redirect(profile.program === "ielts" ? "/ielts/plan/today" : `/${profile.program}/dashboard`);
  return (
    <Wizard
      locale={toLocale(profile.locale)}
      initialName={profile.display_name ?? ""}
      daysPerWeek={profile.days_per_week}
      today={todayInTimezone(profile.timezone)}
    />
  );
}
