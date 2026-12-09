import { CheckRunner } from "@/components/grammar/check-runner";
import type { CheckState } from "@/components/grammar/shared";
import { getLocale } from "@/components/grammar/server";
import { roadNodeOf } from "@/components/road/road-node";
import { callApi } from "@/lib/api";

export async function GrammarCheckRunPage({ searchParams }: { searchParams: Promise<{ restart?: string; from?: string; node?: string }> }) {
  const query = await searchParams;
  const { restart } = query;
  const [locale, state] = await Promise.all([
    getLocale(),
    callApi<CheckState>("POST", "/ielts/grammar/check", { restart: Boolean(restart) }),
  ]);
  return <CheckRunner locale={locale} initial={state} clearRestart={Boolean(restart)} roadNode={roadNodeOf(query)} />;
}
