import Link from "next/link";
import { Mic, PenLine } from "lucide-react";
import { countSamples, samplePage } from "@exam-prep/core/src/modules/sample";
import { SampleCard } from "./sample-card";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { ListGrid } from "@/shared/ui";
import { frameStateOf, type SearchParams } from "@/shared/lib";
import { getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";
import { LIST_PAGE_SIZE } from "@exam-prep/shared";
import { cn } from "@/shared/lib";


export async function SamplesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const speaking = query.skill === "s";
  const result = samplePage(
    speaking ? "speaking" : "writing",
    Object.fromEntries(Object.entries(query).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])),
    locale,
  );
  const filters: ListFilterDef[] = speaking
    ? [
        {
          key: "part",
          label: tr("list.f.part"),
          options: ["1", "2", "3"].map((v) => ({ value: v, label: tr("samples.part", { n: v }) })),
        },
      ]
    : [
        {
          key: "type",
          label: tr("list.f.type"),
          options: [
            ["t2", "samples.typeT2"],
            ["a1", "samples.typeA1"],
            ["g1", "samples.typeG1"],
          ].map(([v, key]) => ({ value: v, label: tr(key) })),
        },
      ];
  const tabHref = (v: "w" | "s") => `/ielts/samples?${new URLSearchParams({ skill: v, ...(result.q ? { q: result.q } : {}) })}`;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("samples.title")}</h1>
      <nav aria-label={tr("samples.skillLabel")} className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
        {(
          [
            ["w", "samples.tabWriting", countSamples("writing")],
            ["s", "samples.tabSpeaking", countSamples("speaking")],
          ] as const
        ).map(([v, key, n]) => (
          <Link
            key={v}
            href={tabHref(v)}
            aria-current={(v === "s") === speaking ? "page" : undefined}
            className={cn(
              "inline-flex min-h-8 items-center rounded-md px-3 font-medium max-md:min-h-11",
              (v === "s") === speaking ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground",
            )}
          >
            {tr(key, { n })}
          </Link>
        ))}
      </nav>

      <div>
        <Link
          href={speaking ? "/ielts/mock-tests?skill=speaking" : "/ielts/mock-tests?skill=writing"}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted max-md:min-h-11"
        >
          {speaking ? <Mic className="size-4" aria-hidden /> : <PenLine className="size-4" aria-hidden />}
          {tr(speaking ? "samples.practiceSpeaking" : "samples.gradeMine")}
        </Link>
      </div>

      <ListFrame
        locale={locale}
        placeholder={tr("samples.searchPlaceholder")}
        filters={filters}
        facets={result.facets}
        state={frameStateOf(result, LIST_PAGE_SIZE)}
        total={result.total}
        defaultSize={LIST_PAGE_SIZE}
      >
        <ListGrid>
          {result.items.map((s) => (
            <SampleCard key={s.slug} sample={s} locale={locale} />
          ))}
        </ListGrid>
      </ListFrame>
    </div>
  );
}
