import type { PaceChoices } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { PaceForm } from "./pace-form";

export const dynamic = "force-dynamic";

/** "Tốc độ học" (Q35): finish the road in 12, 9 or 6 months; it only sets the daily target. */
export default async function PacePage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const [profile, choices] = await Promise.all([getProfile(), settle(callApi<PaceChoices>("GET", "/ielts/road/pace"))]);
  const locale = toLocale(profile.locale);
  if (!choices) return <BlockError locale={locale} href="/ielts/plan/pace" />;
  return <PaceForm choices={choices} locale={locale} from={from === "account" ? "account" : "road"} />;
}
