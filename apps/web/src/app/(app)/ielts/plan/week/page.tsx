import type { RoadDays } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { RoadScreen } from "@/components/road/day-view";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** "Dạng danh sách" (Q11, linked from the road map): the 52 weeks of the 0 → 7.0 road. */
export default async function RoadListPage() {
  const [profile, road] = await Promise.all([getProfile(), settle(callApi<RoadDays>("GET", "/ielts/road/days"))]);
  const locale = toLocale(profile.locale);
  if (!road) return <BlockError locale={locale} href="/ielts/plan/week" />;
  return <RoadScreen road={road} locale={locale} />;
}
