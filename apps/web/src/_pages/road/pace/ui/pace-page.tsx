import type { PaceChoices } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { PaceForm } from "./pace-form";

export async function PacePage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const [profile, choices] = await Promise.all([getProfile(), settle(callApi<PaceChoices>("GET", "/ielts/road/pace"))]);
  const locale = toLocale(profile.locale);
  if (!choices) return <BlockError locale={locale} href="/ielts/plan/pace" />;
  return <PaceForm choices={choices} locale={locale} from={from === "account" ? "account" : "road"} />;
}
