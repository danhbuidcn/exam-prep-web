import type { TodayView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { TodayScreen } from "@/components/road/day-view";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** "Hôm nay" (Q11, 0 → 7.0 road by day): today's items and one button for the next one. */
export default async function TodayPage() {
  const [profile, plan] = await Promise.all([getProfile(), settle(callApi<TodayView>("GET", "/ielts/road/today"))]);
  const locale = toLocale(profile.locale);
  if (!plan) return <BlockError locale={locale} href="/ielts/plan" />;
  return <TodayScreen plan={plan} locale={locale} />;
}
