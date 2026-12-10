import type { RoadDays } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { RoadScreen } from "./road-screen";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function WeekListPage() {
  const [profile, road] = await Promise.all([getProfile(), settle(callApi<RoadDays>("GET", "/ielts/road/days"))]);
  const locale = toLocale(profile.locale);
  if (!road) return <BlockError locale={locale} href="/ielts/plan/week" />;
  return <RoadScreen road={road} locale={locale} />;
}
