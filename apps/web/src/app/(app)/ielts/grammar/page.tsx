import { OverviewBody } from "@/components/grammar/overview-body";
import { PageHead, chip, chipTone, type Overview } from "@/components/grammar/shared";
import { getLocale } from "@/components/grammar/server";
import { callApi } from "@/lib/api";
import { fill } from "@/lib/format";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default async function GrammarPage() {
  const [locale, data] = await Promise.all([getLocale(), callApi<Overview>("GET", "/ielts/grammar")]);
  return (
    <div className="space-y-4">
      <PageHead
        title={t(locale, "grammar.title")}
        action={<span className={cn(chip, chipTone.ok, "py-1 text-sm")}>{fill(t(locale, "grammar.doneOf"), { x: data.doneLessons, n: data.totalLessons })}</span>}
      />
      <OverviewBody data={data} locale={locale} />
    </div>
  );
}
