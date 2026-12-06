import type { PronPathView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { PronPathList } from "@/components/pronunciation/path-list";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** F8 pronunciation: 8 units of steps, one lesson per step, the next step opens at 80%. Extra practice as a list (the road map has the steps). */
export default async function PronunciationPage() {
  const [profile, view] = await Promise.all([getProfile(), settle(callApi<PronPathView>("GET", "/ielts/pronunciation"))]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href="/ielts/pronunciation" />;
  return <PronPathList view={view} locale={locale} />;
}
