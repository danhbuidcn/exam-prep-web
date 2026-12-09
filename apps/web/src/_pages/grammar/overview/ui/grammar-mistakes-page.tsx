import Link from "next/link";
import { MistakeList, type MistakePage } from "@/components/grammar/mistake-list";
import { BackLink, PageHead, btnOutline, card } from "@/components/grammar/shared";
import { getLocale } from "@/components/grammar/server";
import { listApiPath, type SearchParams } from "@/components/list/server";
import { callApi } from "@/lib/api";
import { t } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

export async function GrammarMistakesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const [locale, page] = await Promise.all([
    getLocale(),
    callApi<MistakePage>("GET", listApiPath("/ielts/grammar/mistake-list", query, ["topic"])),
  ]);
  const tr = (key: string) => t(locale, key);
  return (
    <div className="space-y-3">
      <PageHead title={tr("grammar.mistakes")} />
      <BackLink href="/ielts/grammar" label={tr("grammar.title")} />
      {page.totalAll === 0 ? (
        <div className={cn(card, "flex flex-col items-center gap-3 p-8 text-center")}>
          <p className="text-muted-foreground">{tr("grammar.noMistakes")}</p>
          <Link href="/ielts/grammar" className={btnOutline}>
            {tr("grammar.backToGrammar")}
          </Link>
        </div>
      ) : (
        <MistakeList page={page} locale={locale} />
      )}
    </div>
  );
}
