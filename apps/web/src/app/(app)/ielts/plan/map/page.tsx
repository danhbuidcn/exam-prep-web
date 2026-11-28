import type { RoadView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { RoadMap } from "@/components/road/road-view";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** The learning road (F11): open the app, press the lit button, finish, come back. */
export default async function RoadMapPage() {
  const [profile, road] = await Promise.all([getProfile(), settle(callApi<RoadView>("GET", "/ielts/road"))]);
  const locale = toLocale(profile.locale);
  if (!road) return <BlockError locale={locale} href="/ielts/plan/map" />;
  return <RoadMap road={road} locale={locale} />;
}
