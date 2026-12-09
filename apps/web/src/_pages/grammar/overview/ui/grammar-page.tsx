import { GRAMMAR_FILTERS, OverviewBody } from "@/components/grammar/overview-body";
import { listApiPath, type SearchParams } from "@/components/list/server";
import { PageHead, chip, chipTone, type Overview } from "@/components/grammar/shared";
import { getLocale } from "@/components/grammar/server";
import { callApi } from "@/lib/api";
import { fill } from "@/lib/format";
import { t } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

export async function GrammarPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const [locale, data] = await Promise.all([getLocale(), callApi<Overview>("GET", listApiPath("/ielts/grammar", query, GRAMMAR_FILTERS))]);
  return (
    <div className="space-y-4">
      <PageHead
        title={t(locale, "grammar.title")}
        action={
          <span className={cn(chip, chipTone.ok, "py-1 text-sm")}>
            {fill(t(locale, "grammar.doneOf"), { x: data.doneLessons, n: data.totalLessons })}
          </span>
        }
      />
      <OverviewBody data={data} locale={locale} searching={Boolean(query.q || query.skill)} />
    </div>
  );
}
