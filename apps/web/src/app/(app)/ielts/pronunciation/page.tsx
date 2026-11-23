import type { PronPathView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { PronPathMap } from "@/components/pronunciation/path-view";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const STEP = /^s[0-7]-([1-9]|10)$/;

/** F8 pronunciation path: 8 units of steps, one lesson per step, the next step opens at 80%. `?just=<step>`: back from a passed lesson. */
export default async function PronunciationPage({ searchParams }: { searchParams: Promise<{ just?: string }> }) {
  const [profile, view, query] = await Promise.all([getProfile(), settle(callApi<PronPathView>("GET", "/ielts/pronunciation")), searchParams]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href="/ielts/pronunciation" />;
  const just = query.just && STEP.test(query.just) ? query.just : null;
  return <PronPathMap key={just ?? "path"} view={view} locale={locale} just={just} />;
}
