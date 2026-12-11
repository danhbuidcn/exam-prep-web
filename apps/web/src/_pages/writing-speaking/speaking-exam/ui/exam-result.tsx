"use client";

import { useRouter } from "next/navigation";
import type { ExamPlan } from "@exam-prep/core";
import { RoadFinish } from "@/entities/learning-road";
import { card, outlineBtn, primaryBtn } from "@/features/writing-speaking";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { CRITERIA, band, type Summary } from "../model/exam-types";

export function ExamResult({
  summary,
  plan,
  locale,
  exitHref,
  roadNode,
}: {
  summary: Summary;
  plan: ExamPlan;
  locale: Locale;
  exitHref: string;
  roadNode: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{tr("writingSpeaking.exam.resultTitle")}</h1>
      <section className={cn(card, "flex flex-wrap items-center gap-5")}>
        <div>
          <small className="text-xs text-muted-foreground">
            {tr(plan.mode === "quick" ? "writingSpeaking.exam.quick" : "writingSpeaking.exam.full")}
          </small>
          <p className="text-4xl font-bold text-primary-text">{band(summary.overall)}</p>
        </div>
        <ul className="flex min-w-56 flex-1 flex-col gap-2">
          {CRITERIA.map((c) => (
            <li key={c} className="grid grid-cols-[6rem_1fr_auto] items-center gap-2 text-sm">
              <span>{tr(`writingSpeaking.exam.crit.${c}`)}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted">
                <i className="block h-full rounded-full bg-primary" style={{ width: `${(summary.bands[c] / 9) * 100}%` }} />
              </span>
              <b className="tabular-nums">{band(summary.bands[c])}</b>
            </li>
          ))}
        </ul>
      </section>
      <section className={card}>
        <h2 className="text-base font-semibold">{tr("writingSpeaking.exam.focus")}</h2>
        <p className="mt-1 text-sm">
          <b>{tr(`writingSpeaking.exam.crit.${summary.focus.criterion}`)}.</b> {summary.focus.comment}
        </p>
      </section>
      {!!summary.mispronounced.length && (
        <section className={card}>
          <h2 className="text-base font-semibold">{tr("writingSpeaking.exam.pron")}</h2>
          <p className="mt-2 flex flex-wrap gap-1.5">
            {summary.mispronounced.map((m) => (
              <span key={m.word} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                {m.word}
                {m.ipa ? ` ${m.ipa}` : ""}
              </span>
            ))}
          </p>
        </section>
      )}
      <section>
        <h2 className="text-base font-semibold">{tr("writingSpeaking.exam.each")}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {summary.answers.map((a, k) => (
            <li key={k} className={cn(card, "flex items-start justify-between gap-3")}>
              <div className="min-w-0">
                <small className="text-xs text-muted-foreground">Part {a.part}</small>
                <p className="font-semibold [overflow-wrap:anywhere]">{a.question}</p>
                <p className="text-sm text-muted-foreground">{a.comment}</p>
              </div>
              <b className="text-lg text-primary-text tabular-nums">{band(a.overall)}</b>
            </li>
          ))}
        </ul>
      </section>
      {roadNode && <RoadFinish node={roadNode} locale={locale} title={tr("road.kind.speaking")} className={card} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={outlineBtn} onClick={() => window.location.reload()}>
          {tr("writingSpeaking.exam.redo")}
        </button>
        <button type="button" className={primaryBtn} onClick={() => router.push(exitHref)}>
          {tr(roadNode ? "writingSpeaking.exam.toRoad" : "writingSpeaking.exam.toList")}
        </button>
      </div>
    </main>
  );
}
