"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { band, Distribution, SaveChip } from "@/features/writing-speaking";
import type { WritingResultView } from "@/features/writing-speaking";
import { card } from "@/features/writing-speaking";
import { IssueRow, marked, segCls, tabCls } from "./detail-parts";

type Task = WritingResultView["tasks"][number];

const CRITS = ["task", "coherence", "lexical", "grammar"] as const;

const MODES = ["orig", "mark", "up", "out", "model"] as const;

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
            <span className="text-muted-foreground">{tr("writingSpeaking.upgradedLabel")}</span> {o.upgraded}
          </li>
        ))}
      </ol>
    );
  else
    left = (
      <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
        <BookOpen className="size-7" aria-hidden />
        <p>{tr("writingSpeaking.noModel")}</p>
      </div>
    );

  return (
    <section className={cn(card, "space-y-4")}>
      <h2 className="font-semibold">{tr("writingSpeaking.detail")}</h2>
      <div role="tablist" className="flex flex-wrap gap-1">
        {CRITS.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={crit === c} onClick={() => setCrit(c)} className={tabCls(crit === c)}>
            {tr(`writingSpeaking.short.${c === "lexical" ? "vocabulary" : c}`)}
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
                {tr(`writingSpeaking.mode.${m}`)}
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
                  <h3 className="mb-2 text-sm font-semibold">{tr("writingSpeaking.repeated")}</h3>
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
            <h3 className="text-sm font-semibold">{fill(tr("writingSpeaking.issuesN"), { n: issues.length })}</h3>
            {issues.length ? (
              <div className="divide-y">
                {issues.map((i, k) => (
                  <IssueRow key={i.id} issue={i} n={k + 1} locale={locale} showGrammar={crit === "grammar"} />
                ))}
              </div>
            ) : (
              <p className="py-2 text-sm text-muted-foreground">{tr("writingSpeaking.noIssues")}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
