import { GRAMMAR_FILTERS, OverviewBody } from "./overview-body";
import { listApiPath, type SearchParams } from "@/shared/lib";
import { PageHead, chip, chipTone, type Overview } from "@/features/grammar";
import { getLocale } from "@/shared/server";
import { callApi } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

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
