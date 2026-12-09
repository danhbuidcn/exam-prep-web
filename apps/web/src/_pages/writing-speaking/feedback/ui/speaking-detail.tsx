"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { s4Action } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { band, Distribution, SaveChip } from "@/features/writing-speaking";
import type { SpeakingResultView } from "@/features/writing-speaking";
import { IssueRow, marked, segCls, tabCls } from "./writing-detail";
import { card, chip } from "@/features/writing-speaking";

type Answer = SpeakingResultView["answers"][number];
type Result = NonNullable<SpeakingResultView["feedback"]>["result"];
const TABS = ["fluency", "lexical", "pronunciation", "grammar"] as const;
const MODES = ["orig", "mark", "better"] as const;

function SpeedBar({ wpm, locale }: { wpm: number; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const pct = (v: number) => ((Math.min(200, Math.max(60, v)) - 60) / 140) * 100;
  const zone = wpm < 120 ? "slow" : wpm > 150 ? "fast" : "ideal";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">
          {tr("s4.speed")}: {fill(tr("s4.wpm"), { n: wpm })}
        </span>
        <span className={cn(chip, zone === "ideal" ? "border-success/40 text-success" : "border-warning/40 text-warning")}>
          {tr(`s4.zone.${zone}`)}
        </span>
      </div>
      <div className="relative h-2.5 rounded-full bg-muted">
        <span
          className="absolute inset-y-0 rounded-full bg-success/30"
          style={{ left: `${pct(120)}%`, width: `${pct(150) - pct(120)}%` }}
        />
        <span
          className="absolute -top-1 size-4.5 -translate-x-1/2 rounded-full border-2 border-card bg-primary"
          style={{ left: `${pct(wpm)}%` }}
          aria-hidden
        />
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground">
        <span>60</span>
        <span>120</span>
        <span>150</span>
        <span>200</span>
      </div>
    </div>
  );
}

function PlayButton({ attemptId, index, locale }: { attemptId: string; index: number; locale: Locale }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      aria-label={t(locale, "s4.listen")}
      disabled={busy}
      className="grid size-8 shrink-0 place-items-center rounded-full border hover:bg-muted"
      onClick={async () => {
        setBusy(true);
        try {
          const { url } = await s4Action<{ url: string }>("GET", `/ielts/speaking/attempts/${attemptId}/audio/${index}`);
          await new Audio(url).play();
        } catch {
          toast.error(t(locale, "s4.checkFailed"));
        } finally {
          setBusy(false);
        }
      }}
    >
      <Play className="size-3.5" aria-hidden />
    </button>
  );
}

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
  const graded = (a: Answer) => a.status === "transcribed";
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
      <h2 className="font-semibold">{tr("s4.detail")}</h2>
      {parts.length > 1 && (
        <div role="tablist" className="flex gap-1 border-b pb-2">
          {parts.map((p) => (
            <button key={p} type="button" role="tab" aria-selected={p === part} onClick={() => setPart(p)} className={tabCls(p === part)}>
              {fill(tr("s4.partN"), { n: p })}
            </button>
          ))}
        </div>
      )}
      <div role="tablist" className="flex flex-wrap gap-1">
        {TABS.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={tab === c} onClick={() => setTab(c)} className={tabCls(tab === c)}>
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
          <ol className="space-y-3">
            {answers.map((a) => {
              const better = r.better_answers.find((b) => b.answer_index === a.index)?.text;
              const lowConf = graded(a) && a.metrics?.confidence !== null && (a.metrics?.confidence ?? 1) < 0.6;
              return (
                <li
                  key={a.index}
                  className={cn("rounded-xl border p-3", lowConf && tab === "pronunciation" && "border-warning/50 bg-warning/8")}
                >
                  <div className="flex items-start gap-2">
                    {a.hasAudio && data.attempt.id !== "sample" && (
                      <PlayButton attemptId={data.attempt.id} index={a.index} locale={locale} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">{fill(tr("s4.answerN"), { n: a.index + 1 })}</p>
                      <p className="font-medium">{a.question}</p>
                    </div>
                    {!graded(a) && <span className={cn(chip, "shrink-0 bg-muted text-muted-foreground")}>{tr("s4.notGraded")}</span>}
                  </div>
                  {graded(a) ? (
                    <p className="mt-2 text-[15px] leading-7">
                      {mode === "better" ? (
                        <span className="text-success">{better ?? a.transcript}</span>
                      ) : mode === "mark" ? (
                        marked(a.transcript ?? "", issuesOf(a), numberOf)
                      ) : (
                        a.transcript
                      )}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-muted-foreground">{tr(`s4.status.${a.status}`)}</p>
                  )}
                  {lowConf && tab === "pronunciation" && <p className="mt-1 text-xs text-warning">{tr("s4.lowConfidence")}</p>}
                </li>
              );
            })}
          </ol>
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
                <p className="text-sm font-semibold">{tr("s4.linkers")}</p>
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
                <b>{tr("s4.hesitations")}:</b> {fill(tr("s4.pausesN"), { n: pauses })} · {fill(tr("s4.fillersN"), { n: fillers })}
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
                  {tr(`s4.gTab.${g}`)}
                </button>
              ))}
            </div>
          )}
          <div>
            {tab === "grammar" && !shownIssues.length ? (
              <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{tr("s4.grammarClean")}</p>
            ) : (
              <>
                <h3 className="text-sm font-semibold">{fill(tr("s4.issuesN"), { n: shownIssues.length })}</h3>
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
                  <p className="py-2 text-sm text-muted-foreground">{tr("s4.noIssues")}</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
