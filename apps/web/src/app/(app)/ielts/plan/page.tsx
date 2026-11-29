import type { RoadMapData, TodayView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { DayMap } from "@/components/road/day-map";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** "Lộ trình" (Q20b, F11): the road as a map of buttons, one per day of the 0 → 7.0 curriculum; open the app, press the lit button. */
export default async function RoadMapPage() {
  const [profile, map, today] = await Promise.all([
    getProfile(),
    settle(callApi<RoadMapData>("GET", "/ielts/road/map")),
    settle(callApi<TodayView>("GET", "/ielts/road/today")),
  ]);
  const locale = toLocale(profile.locale);
  if (!map || !today) return <BlockError locale={locale} href="/ielts/plan" />;
  return <DayMap map={map} today={today} locale={locale} />;
}
