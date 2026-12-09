import { redirect } from "next/navigation";
import { todayInTimezone } from "@exam-prep/shared";
import { getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { Wizard } from "@/app/onboarding/wizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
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
