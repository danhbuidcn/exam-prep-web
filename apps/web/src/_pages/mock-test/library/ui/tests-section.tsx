import Link from "next/link";
import { LIST_PAGE_SIZE, type ListResult } from "@exam-prep/shared";
import { callApi } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { ListGrid } from "@/shared/ui";
import { frameStateOf, listApiPath } from "@/shared/lib";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { TestCard } from "./test-card";
import { Search, TestItem } from "./library-shared";


export async function Tests({
  locale,
  skill,
  module,
  query,
  href,
}: {
  locale: Locale;
  skill: string;
  module: string;
  query: Search;
  href: (o: Search) => string;
}) {
  const tr = (key: string) => t(locale, key);
  const result = await callApi<ListResult<TestItem> & { resumable: TestItem[]; randomId: string | null; series: string[] }>(
    "GET",
    listApiPath("/ielts/test-list", query, ["series"], { skill, ...(skill === "reading" ? { module } : {}) }),
  );
  const filters: ListFilterDef[] = [
    { key: "series", label: tr("list.f.series"), options: result.series.map((name) => ({ value: name, label: name })) },
  ];
  const other = module === "academic" ? "general" : "academic";
  const noTests = result.total === 0 && !result.q && !Object.keys(result.filters).length;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {skill === "reading" ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{tr(module === "academic" ? "ieltsAcademic" : "ieltsGeneral")}</span>
            {" · "}
            <Link href={href({ module: other, series: undefined })} className="text-primary-text underline-offset-2 hover:underline">
              {fill(tr("ieltsSwitchTo"), { name: tr(other === "academic" ? "ieltsAcademic" : "ieltsGeneral") })}
            </Link>
          </p>
        ) : (
          <span />
        )}
        {result.randomId && (
          <Link
            href={`/ielts/${skill}/${result.randomId}`}
            className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium hover:bg-muted"
          >
            {tr("ieltsRandom")}
          </Link>
        )}
      </div>

      {result.resumable.length > 0 && (
        <section className="space-y-3 rounded-3xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{tr("ieltsInProgress")}</h2>
          {result.resumable.map((test) => (
            <TestCard key={test.id} test={test} locale={locale} bare />
          ))}
        </section>
      )}

      {noTests ? (
        <p className="text-muted-foreground">{tr("ieltsEmptyTests")}</p>
      ) : (
        <ListFrame
          locale={locale}
          placeholder={tr("list.search.tests")}
          filters={filters}
          facets={result.facets}
          state={frameStateOf(result, LIST_PAGE_SIZE)}
          total={result.total}
          defaultSize={LIST_PAGE_SIZE}
        >
          <ListGrid>
            {result.items.map((test) => (
              <TestCard key={test.id} test={test} locale={locale} />
            ))}
          </ListGrid>
        </ListFrame>
      )}
    </>
  );
}
