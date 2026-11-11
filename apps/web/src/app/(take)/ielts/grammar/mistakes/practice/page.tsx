import { PracticeRunner } from "@/components/grammar/practice-runner";
import type { Mistake } from "@/components/grammar/shared";
import { explainLangOf, getLocale } from "@/components/grammar/server";
import { callApi } from "@/lib/api";
import { t } from "@/lib/i18n";

/** "Luyện các câu này": every open mistake, answers sent with fromMistakes. */
export default async function GrammarMistakesPracticePage() {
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
