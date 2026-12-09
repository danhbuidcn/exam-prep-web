import { PracticeRunner } from "@/features/grammar";
import type { Mistake } from "@/features/grammar";
import { getLocale } from "@/shared/server";
import { explainLangOf } from "../api/explain-language";
import { callApi } from "@/shared/server";
import { t } from "@exam-prep/i18n";

export async function GrammarMistakesPracticePage() {
  const [locale, { items }] = await Promise.all([getLocale(), callApi<{ items: Mistake[] }>("GET", "/ielts/grammar/mistakes")]);
  return (
    <PracticeRunner
      locale={locale}
      explainLang={await explainLangOf(items, locale)}
      mode="mistakes"
      title={t(locale, "grammar.mistakes")}
      exitHref="/ielts/grammar/mistakes"
      items={items.map((m) => ({ lessonId: m.lessonId, exercise: m.exercise }))}
      prior={{}}
      nextHref={null}
    />
  );
}
