import type { TodayView } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { TodayScreen } from "./day-view";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function TodayPage() {
  const [profile, plan] = await Promise.all([getProfile(), settle(callApi<TodayView>("GET", "/ielts/road/today"))]);
  const locale = toLocale(profile.locale);
  if (!plan) return <BlockError locale={locale} href="/ielts/plan/today" />;
  return <TodayScreen plan={plan} locale={locale} />;
}
