import { CheckRunner } from "@/components/grammar/check-runner";
import type { CheckState } from "@/components/grammar/shared";
import { getLocale } from "@/components/grammar/server";
import { callApi } from "@/lib/api";

/** Gap check run: resumes the open check, or starts one (`?restart=1` closes the open one first). */
export default async function GrammarCheckRunPage({ searchParams }: { searchParams: Promise<{ restart?: string }> }) {
  const { restart } = await searchParams;
  const [locale, state] = await Promise.all([getLocale(), callApi<CheckState>("POST", "/ielts/grammar/check", { restart: Boolean(restart) })]);
  return <CheckRunner locale={locale} initial={state} clearRestart={Boolean(restart)} />;
}
