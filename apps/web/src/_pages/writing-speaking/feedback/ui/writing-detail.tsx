"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { band, Distribution, SaveChip } from "@/features/writing-speaking";
import type { WritingResultView } from "@/features/writing-speaking";
import { card } from "@/features/writing-speaking";

type Task = WritingResultView["tasks"][number];
const CRITS = ["task", "coherence", "lexical", "grammar"] as const;
const MODES = ["orig", "mark", "up", "out", "model"] as const;

export const tabCls = (on: boolean) =>
  cn(
    "min-h-10 rounded-full border px-4 text-sm font-medium",
    on ? "border-primary bg-primary/10 text-primary-text" : "border-transparent text-muted-foreground hover:text-foreground",
  );
export const segCls = (on: boolean) =>
  cn(
    "min-h-9 whitespace-nowrap rounded-md px-3 text-sm",
    on ? "bg-card font-medium text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground",
  );

export function IssueRow({
  issue,
  n,
  locale,
  showGrammar,
  extra,
}: {
  issue: { quote: string; fix: string; type: string; why: string; grammarTopic?: string | null };
  n: number;
  locale: Locale;
  showGrammar: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 py-2">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-destructive text-xs font-bold text-white">{n}</span>
      <div className="min-w-0 space-y-1 text-sm">
        <p>
          <del className="text-destructive decoration-2">{issue.quote}</del> →{" "}
          <ins className="font-medium text-success no-underline">{issue.fix}</ins>
        </p>
        <p className="text-xs text-muted-foreground">
          {issue.type} · {issue.why}
        </p>
        {extra}
        {showGrammar && issue.grammarTopic && (
          <Link
            href={`/ielts/grammar/${issue.grammarTopic}`}
            className="inline-flex rounded-full border border-success/40 px-2.5 py-0.5 text-xs text-success hover:bg-success/10"
          >
            {fill(t(locale, "s4.grammarLesson"), { name: issue.type })}
          </Link>
        )}
      </div>
    </div>
  );
}

export function marked(sentence: string, issues: { quote: string }[], numberOf: (i: { quote: string }) => number) {
  const parts: React.ReactNode[] = [];
  let rest = sentence;
  const lower = () => rest.toLowerCase();
  const sorted = issues
    .map((i) => ({ i, at: sentence.toLowerCase().indexOf(i.quote.toLowerCase()) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at);
  let offset = 0;
  for (const { i } of sorted) {
    const at = lower().indexOf(i.quote.toLowerCase());
    if (at < 0) continue;
    parts.push(rest.slice(0, at));
    parts.push(
      <mark
        key={`${offset}-${at}`}
        className="rounded bg-destructive/12 px-0.5 text-inherit underline decoration-destructive decoration-2 underline-offset-4"
      >
        {rest.slice(at, at + i.quote.length)}
        <sup className="ml-0.5 font-bold text-destructive">{numberOf(i)}</sup>
      </mark>,
    );
    offset += at + i.quote.length;
    rest = rest.slice(at + i.quote.length);
  }
  parts.push(rest);
  return parts;
}

export function WritingDetail({ task, locale, initialTab }: { task: Task; locale: Locale; initialTab?: string }) {
  const tr = (key: string) => t(locale, key);
  const r = task.feedback!.result;
  const [crit, setCrit] = useState<(typeof CRITS)[number]>(
    (CRITS as readonly string[]).includes(initialTab ?? "") ? (initialTab as (typeof CRITS)[number]) : "task",
  );
  const [mode, setMode] = useState<(typeof MODES)[number]>("mark");
  const issues = r.issues.filter((i) => i.criterion === crit);
  const numberOf = (i: { quote: string }) => issues.findIndex((x) => x.quote === i.quote) + 1;

  let left: React.ReactNode;
  if (mode === "orig") left = <p className="whitespace-pre-line leading-7">{task.text}</p>;
  else if (mode === "mark")
    left = (
      <p className="leading-8">
        {task.sentences.map((s, si) => (
          <span key={si}>
            {marked(
              s,
              issues.filter((i) => i.sentence_index === si),
              numberOf,
            )}{" "}
          </span>
        ))}
      </p>
    );
  else if (mode === "up")
    left = (
      <div className="space-y-3 leading-7">
        {(r.improved_version || "").split(/\n\n+/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    );
  else if (mode === "out")
    left = (
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {r.outline.map((o) => (
          <li key={o.idea}>
            <b>{o.idea}</b>
            <br />
            <span className="text-muted-foreground">{tr("s4.upgradedLabel")}</span> {o.upgraded}
          </li>
        ))}
      </ol>
    );
  else
    left = (
      <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
        <BookOpen className="size-7" aria-hidden />
        <p>{tr("s4.noModel")}</p>
      </div>
    );

  return (
    <section className={cn(card, "space-y-4")}>
      <h2 className="font-semibold">{tr("s4.detail")}</h2>
      <div role="tablist" className="flex flex-wrap gap-1">
        {CRITS.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={crit === c} onClick={() => setCrit(c)} className={tabCls(crit === c)}>
            {tr(`s4.short.${c === "lexical" ? "vocabulary" : c}`)}
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-3">
          <div role="radiogroup" className="flex max-w-full gap-0.5 overflow-x-auto scroll-fade-x rounded-lg bg-muted p-[3px]">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => setMode(m)}
                className={segCls(mode === m)}
              >
                {tr(`s4.mode.${m}`)}
              </button>
            ))}
          </div>
          <div className="text-[15px]">{left}</div>
        </div>
        <div className="min-w-0 space-y-4 lg:border-l lg:pl-5">
          <div className="flex gap-3">
            <b className="text-3xl text-primary-text tabular-nums">{band(r.bands[crit])}</b>
            <p className="text-sm">{r.criteria_comments[crit]}</p>
          </div>
          {crit === "lexical" && (
            <>
              <Distribution dist={r.vocab_distribution as Record<string, number>} locale={locale} />
              {r.rephrase.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">{tr("s4.repeated")}</h3>
                  <div className="space-y-2">
                    {r.rephrase.map((p) => (
                      <div key={p.phrase} className="text-sm">
                        <b>{p.phrase}</b> × {p.count}
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {p.alternatives.map((a) => (
                            <SaveChip key={a} text={a} sourceTitle={task.prompt.type} locale={locale} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
          <div>
            <h3 className="text-sm font-semibold">{fill(tr("s4.issuesN"), { n: issues.length })}</h3>
            {issues.length ? (
              <div className="divide-y">
                {issues.map((i, k) => (
                  <IssueRow key={i.id} issue={i} n={k + 1} locale={locale} showGrammar={crit === "grammar"} />
                ))}
              </div>
            ) : (
              <p className="py-2 text-sm text-muted-foreground">{tr("s4.noIssues")}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
