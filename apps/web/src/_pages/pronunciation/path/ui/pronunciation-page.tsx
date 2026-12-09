import type { PronPathView } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { PronPathList } from "./path-list";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function PronunciationPage() {
  const [profile, view] = await Promise.all([getProfile(), settle(callApi<PronPathView>("GET", "/ielts/pronunciation"))]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href="/ielts/pronunciation" />;
  return <PronPathList view={view} locale={locale} />;
}
