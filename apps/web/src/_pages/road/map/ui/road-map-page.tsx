import type { RoadMapData, TodayView } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { DayMap } from "./day-map";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function RoadMapPage() {
  const [profile, map, today] = await Promise.all([
    getProfile(),
    settle(callApi<RoadMapData>("GET", "/ielts/road/map")),
    settle(callApi<TodayView>("GET", "/ielts/road/today")),
  ]);
  const locale = toLocale(profile.locale);
  if (!map || !today) return <BlockError locale={locale} href="/ielts/plan" />;
  return <DayMap map={map} today={today} locale={locale} />;
}
