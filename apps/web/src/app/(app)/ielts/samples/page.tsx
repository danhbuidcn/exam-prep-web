import { Suspense } from "react";
import Link from "next/link";
import { Mic, PenLine } from "lucide-react";
import { countSamples, listSamples, type SpeakingPart, type WritingType } from "@exam-prep/core/src/s6/samples";
import { SampleCard } from "@/components/samples/sample-card";
import { SearchBox } from "@/components/samples/search-box";
import { getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Query = { skill?: string; type?: string; part?: string; q?: string };

const WRITING_TYPES = [["", "s6.samples.all"], ["t2", "s6.samples.typeT2"], ["a1", "s6.samples.typeA1"], ["g1", "s6.samples.typeG1"]] as const;
const PARTS = ["", "1", "2", "3"] as const;

const href = (q: Query) => {
  const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
  return p.size ? `/ielts/samples?${p}` : "/ielts/samples";
};

const pill = (on: boolean) =>
  cn("inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors max-md:min-h-11", on ? "border-primary bg-primary/12 font-medium text-primary-text" : "bg-card hover:bg-muted");

/** F7 list: Writing | Speaking switch, type filter, search (Enter). */
export default async function SamplesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const speaking = query.skill === "s";
  const q = query.q?.trim() ?? "";
  const type = WRITING_TYPES.some(([v]) => v && v === query.type) ? (query.type as WritingType) : undefined;
  const part = PARTS.some((v) => v && v === query.part) ? (Number(query.part) as SpeakingPart) : undefined;
  const list = speaking ? listSamples("speaking", { part, q }) : listSamples("writing", { type, q });
  const keep = { q };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("s6.samples.title")}</h1>
      <Suspense>
        <SearchBox placeholder={tr("s6.samples.searchPlaceholder")} label={tr("s6.samples.searchLabel")} />
      </Suspense>

      <nav aria-label={tr("s6.samples.skillLabel")} className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
        {([["w", "s6.samples.tabWriting", countSamples("writing")], ["s", "s6.samples.tabSpeaking", countSamples("speaking")]] as const).map(([v, key, n]) => (
          <Link key={v} href={href({ skill: v, ...keep })} aria-current={(v === "s") === speaking ? "page" : undefined} className={cn("inline-flex min-h-8 items-center rounded-md px-3 font-medium max-md:min-h-11", (v === "s") === speaking ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground")}>
            {tr(key, { n })}
          </Link>
        ))}
      </nav>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {speaking
          ? PARTS.map((v) => (
              <Link key={v} href={href({ skill: "s", part: v, ...keep })} className={pill((part ? String(part) : "") === v)}>
                {v ? tr("s6.samples.part", { n: v }) : tr("s6.samples.all")}
              </Link>
            ))
          : WRITING_TYPES.map(([v, key]) => (
              <Link key={v} href={href({ skill: "w", type: v, ...keep })} className={pill((type ?? "") === v)}>
                {tr(key)}
              </Link>
            ))}
      </div>

      <div>
        <Link href={speaking ? "/ielts/mock-tests?skill=speaking" : "/ielts/mock-tests?skill=writing"} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted max-md:min-h-11">
          {speaking ? <Mic className="size-4" aria-hidden /> : <PenLine className="size-4" aria-hidden />}
          {tr(speaking ? "s6.samples.practiceSpeaking" : "s6.samples.gradeMine")}
        </Link>
      </div>

      {list.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <SampleCard key={s.slug} sample={s} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card py-12 text-center">
          <p className="px-4 font-medium">{tr("s6.samples.noMatch", { q })}</p>
          <Link href={href({ skill: speaking ? "s" : "w" })} className="inline-flex min-h-9 items-center rounded-lg border px-3 text-sm font-medium hover:bg-muted max-md:min-h-11">
            {tr("s6.samples.clearSearch")}
          </Link>
        </div>
      )}
    </div>
  );
}
