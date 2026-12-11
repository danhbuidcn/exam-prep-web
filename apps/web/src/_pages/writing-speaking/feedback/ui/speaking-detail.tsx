"use client";

import { useState } from "react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { band, Distribution, SaveChip } from "@/features/writing-speaking";
import type { SpeakingResultView } from "@/features/writing-speaking";
import { IssueRow, segCls, tabCls } from "./detail-parts";
import { card } from "@/features/writing-speaking";
import { SpeedBar } from "./speaking-audio";
import { SpeakingAnswers, graded, type Answer, type Result } from "./speaking-answers";

const TABS = ["fluency", "lexical", "pronunciation", "grammar"] as const;

const MODES = ["orig", "mark", "better"] as const;

export function SpeakingDetail({
  data,
  locale,
  initialTab,
  clean,
}: {
  data: SpeakingResultView;
  locale: Locale;
  initialTab?: string;
  clean?: boolean;
}) {
  const tr = (key: string) => t(locale, key);
  const r = data.feedback!.result as Result;
  const parts = [...new Set(data.answers.map((a) => a.part))];
  const [part, setPart] = useState(parts[0]);
  const tabFromUrl = initialTab === "pron" ? "pronunciation" : initialTab;
  const [tab, setTab] = useState<(typeof TABS)[number]>(
    (TABS as readonly string[]).includes(tabFromUrl ?? "") ? (tabFromUrl as (typeof TABS)[number]) : "fluency",
  );
  const [mode, setMode] = useState<(typeof MODES)[number]>("orig");
  const [gtab, setGtab] = useState<"err" | "fixed">("err");
  const answers = data.answers.filter((a) => a.part === part);
  const issuesOf = (a: Answer) => r.issues.filter((i) => i.answer_index === a.index && i.criterion === tab);
  const partIssues = answers.flatMap(issuesOf);
  const shownIssues = tab === "grammar" && clean ? [] : partIssues;
  const numberOf = (i: { quote: string }) => partIssues.findIndex((x) => x.quote === i.quote) + 1;
  const timed = answers.filter((a) => graded(a) && a.metrics);
  const avgWpm = timed.length ? Math.round(timed.reduce((s, a) => s + (a.metrics?.wpm ?? 0), 0) / timed.length) : 0;
  const linkers: Record<string, number> = {};
  let pauses = 0;
  let fillers = 0;
  for (const a of timed) {
    for (const [k, v] of Object.entries(a.metrics?.linkers ?? {})) linkers[k] = (linkers[k] ?? 0) + v;
    pauses += a.metrics?.pauses ?? 0;
    fillers += Object.values(a.metrics?.fillers ?? {}).reduce((x, y) => x + y, 0);
  }

  return (
    <section className={cn(card, "space-y-4")}>
      <h2 className="font-semibold">{tr("writingSpeaking.detail")}</h2>
      {parts.length > 1 && (
        <div role="tablist" className="flex gap-1 border-b pb-2">
          {parts.map((p) => (
            <button key={p} type="button" role="tab" aria-selected={p === part} onClick={() => setPart(p)} className={tabCls(p === part)}>
              {fill(tr("writingSpeaking.partN"), { n: p })}
            </button>
          ))}
        </div>
      )}
      <div role="tablist" className="flex flex-wrap gap-1">
        {TABS.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={tab === c} onClick={() => setTab(c)} className={tabCls(tab === c)}>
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
          <SpeakingAnswers
            answers={answers}
            result={r}
            tab={tab}
            mode={mode}
            attemptId={data.attempt.id}
            issuesOf={issuesOf}
            numberOf={numberOf}
            locale={locale}
          />
        </div>
        <div className="min-w-0 space-y-4 lg:border-l lg:pl-5">
          <div className="flex gap-3">
            <b className="text-3xl text-primary-text tabular-nums">{band(r.bands[tab])}</b>
            <p className="text-sm">{r.criteria_comments[tab]}</p>
          </div>
          {tab === "fluency" && timed.length > 0 && (
            <div className="space-y-3">
              <SpeedBar wpm={avgWpm} locale={locale} />
              <div>
                <p className="text-sm font-semibold">{tr("writingSpeaking.linkers")}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {Object.entries(linkers)
                    .sort((a, b) => b[1] - a[1])
                    .map(([k, v]) => (
                      <span key={k} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                        {k} × {v}
                      </span>
                    ))}
                </div>
              </div>
              <p className="text-sm">
                <b>{tr("writingSpeaking.hesitations")}:</b> {fill(tr("writingSpeaking.pausesN"), { n: pauses })} ·{" "}
                {fill(tr("writingSpeaking.fillersN"), { n: fillers })}
              </p>
            </div>
          )}
          {tab === "lexical" && (
            <>
              <Distribution dist={r.vocab_distribution as Record<string, number>} locale={locale} />
              {r.rephrase.map((p) => (
                <div key={p.phrase} className="text-sm">
                  <b>{p.phrase}</b> × {p.count}
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {p.alternatives.map((alt) => (
                      <SaveChip key={alt} text={alt} sourceTitle="speaking" locale={locale} />
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
          {tab === "grammar" && (
            <div role="tablist" className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
              {(["err", "fixed"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={gtab === g}
                  onClick={() => setGtab(g)}
                  className={segCls(gtab === g)}
                >
                  {tr(`writingSpeaking.gTab.${g}`)}
                </button>
              ))}
            </div>
          )}
          <div>
            {tab === "grammar" && !shownIssues.length ? (
              <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{tr("writingSpeaking.grammarClean")}</p>
            ) : (
              <>
                <h3 className="text-sm font-semibold">{fill(tr("writingSpeaking.issuesN"), { n: shownIssues.length })}</h3>
                {shownIssues.length ? (
                  <div className="divide-y">
                    {shownIssues.map((i, k) =>
                      tab === "grammar" && gtab === "fixed" ? (
                        <p key={i.id} className="py-2 text-sm text-success">
                          {i.fix}
                        </p>
                      ) : (
                        <IssueRow
                          key={i.id}
                          issue={i}
                          n={k + 1}
                          locale={locale}
                          showGrammar={tab === "grammar"}
                          extra={i.ipa ? <p className="font-mono text-xs">{i.ipa}</p> : null}
                        />
                      ),
                    )}
                  </div>
                ) : (
                  <p className="py-2 text-sm text-muted-foreground">{tr("writingSpeaking.noIssues")}</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
