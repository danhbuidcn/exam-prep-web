import type { TodayView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { TodayScreen } from "@/components/road/day-view";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const [profile, plan] = await Promise.all([getProfile(), settle(callApi<TodayView>("GET", "/ielts/road/today"))]);
  const locale = toLocale(profile.locale);
  if (!plan) return <BlockError locale={locale} href="/ielts/plan/today" />;
  return <TodayScreen plan={plan} locale={locale} />;
}
