import type { PaceChoices } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { PaceForm } from "@/app/(app)/ielts/plan/pace/pace-form";

export const dynamic = "force-dynamic";

export default async function PacePage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const [profile, choices] = await Promise.all([getProfile(), settle(callApi<PaceChoices>("GET", "/ielts/road/pace"))]);
  const locale = toLocale(profile.locale);
  if (!choices) return <BlockError locale={locale} href="/ielts/plan/pace" />;
  return <PaceForm choices={choices} locale={locale} from={from === "account" ? "account" : "road"} />;
}
