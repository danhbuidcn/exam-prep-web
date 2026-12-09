import Link from "next/link";
import { Mic, PenLine } from "lucide-react";
import { countSamples, samplePage } from "@exam-prep/core/src/s6/samples";
import { SampleCard } from "@/components/samples/sample-card";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { ListGrid } from "@/components/list/list-card";
import { frameStateOf, type SearchParams } from "@/components/list/server";
import { getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

export async function SamplesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const speaking = query.skill === "s";
  const result = samplePage(
    speaking ? "speaking" : "writing",
    Object.fromEntries(Object.entries(query).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])),
  );
  const filters: ListFilterDef[] = speaking
    ? [
        {
          key: "part",
          label: tr("list.f.part"),
          options: ["1", "2", "3"].map((v) => ({ value: v, label: tr("s6.samples.part", { n: v }) })),
        },
      ]
    : [
        {
          key: "type",
          label: tr("list.f.type"),
          options: [
            ["t2", "s6.samples.typeT2"],
            ["a1", "s6.samples.typeA1"],
            ["g1", "s6.samples.typeG1"],
          ].map(([v, key]) => ({ value: v, label: tr(key) })),
        },
      ];
  const tabHref = (v: "w" | "s") => `/ielts/samples?${new URLSearchParams({ skill: v, ...(result.q ? { q: result.q } : {}) })}`;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("s6.samples.title")}</h1>
      <nav aria-label={tr("s6.samples.skillLabel")} className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
        {(
          [
            ["w", "s6.samples.tabWriting", countSamples("writing")],
            ["s", "s6.samples.tabSpeaking", countSamples("speaking")],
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
          {tr(speaking ? "s6.samples.practiceSpeaking" : "s6.samples.gradeMine")}
        </Link>
      </div>

      <ListFrame
        locale={locale}
        placeholder={tr("s6.samples.searchPlaceholder")}
        filters={filters}
        facets={result.facets}
        state={frameStateOf(result, PAGE_SIZE)}
        total={result.total}
        defaultSize={PAGE_SIZE}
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
