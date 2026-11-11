import Link from "next/link";
import { MistakeList } from "@/components/grammar/mistake-list";
import { BackLink, PageHead, btnOutline, card, type Mistake } from "@/components/grammar/shared";
import { explainLangOf, getLocale } from "@/components/grammar/server";
import { callApi } from "@/lib/api";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default async function GrammarMistakesPage() {
  const [locale, { items }] = await Promise.all([getLocale(), callApi<{ items: Mistake[] }>("GET", "/ielts/grammar/mistakes")]);
  const tr = (key: string) => t(locale, key);
  return (
    <div className="space-y-3">
      <PageHead title={tr("grammar.mistakes")} />
      <BackLink href="/ielts/grammar" label={tr("grammar.title")} />
      {items.length === 0 ? (
        <div className={cn(card, "flex flex-col items-center gap-3 p-8 text-center")}>
          <p className="text-muted-foreground">{tr("grammar.noMistakes")}</p>
          <Link href="/ielts/grammar" className={btnOutline}>{tr("grammar.backToGrammar")}</Link>
        </div>
      ) : (
        <MistakeList items={items} locale={locale} explainLang={await explainLangOf(items, locale)} />
      )}
    </div>
  );
}
