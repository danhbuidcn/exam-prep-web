import { CheckRunner } from "./check-runner";
import type { CheckState } from "@/features/grammar";
import { getLocale } from "@/shared/server";
import { roadNodeOf } from "@/entities/learning-road";
import { callApi } from "@/shared/server";

export async function GrammarCheckRunPage({ searchParams }: { searchParams: Promise<{ restart?: string; from?: string; node?: string }> }) {
  const query = await searchParams;
  const { restart } = query;
  const [locale, state] = await Promise.all([
    getLocale(),
    callApi<CheckState>("POST", "/ielts/grammar/check", { restart: Boolean(restart) }),
  ]);
  return <CheckRunner locale={locale} initial={state} clearRestart={Boolean(restart)} roadNode={roadNodeOf(query)} />;
}
