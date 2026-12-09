import type { RoadDays } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { RoadScreen } from "./day-view";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@exam-prep/i18n";

export async function WeekListPage() {
  const [profile, road] = await Promise.all([getProfile(), settle(callApi<RoadDays>("GET", "/ielts/road/days"))]);
  const locale = toLocale(profile.locale);
  if (!road) return <BlockError locale={locale} href="/ielts/plan/week" />;
  return <RoadScreen road={road} locale={locale} />;
}
