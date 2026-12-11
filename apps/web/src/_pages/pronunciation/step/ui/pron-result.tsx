"use client";

import Link from "next/link";
import { Award, BookOpen, ChevronRight, Loader2, RotateCcw, Target, Trophy, Volume2 } from "lucide-react";
import type { PronResult, PronStepView } from "@exam-prep/core";
import { RoadFinish, ROAD_HREF } from "@/entities/learning-road";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { nextName, PRON_HREF, stepFull, stepName } from "@/features/pronunciation";
import { answerText } from "../model/item-draft";

function Ring({ percent }: { percent: number }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className="pn-ring" role="img" aria-label={`${percent}%`}>
      <circle cx="48" cy="48" r={r} fill="none" strokeWidth="8" className="pn-ring-bg" />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform="rotate(-90 48 48)"
        className="pn-ring-fg"
      />
      <text x="48" y="54" textAnchor="middle" className="pn-ring-t">
        {percent}%
      </text>
    </svg>
  );
}

export function ResultView({
  result,
  step,
  locale,
  roadNode,
  title,
  onPlay,
  busy,
  onAgain,
  onCards,
  onContinue,
}: {
  result: PronResult;
  step: PronStepView;
  locale: Locale;
  roadNode: string | null;
  title: string;
  onPlay: (url: string | null) => void;
  busy: boolean;
  onAgain: () => void;
  onCards: () => void;
  onContinue: () => void;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const name = stepName(locale, result);
  const opened = result.opened ? nextName(locale, result, result.opened) : null;
  const again = (
    <button type="button" className={cn("pn-btn", result.passed ? "out" : "pri")} onClick={onAgain} disabled={busy} data-testid="pn-again">
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}
      {tr("pronunciation.retry")}
    </button>
  );
  return (
    <>
      <section className="pn-panel pn-res" data-testid="pn-result" data-passed={result.passed}>
        <Ring percent={result.percent} />
        <h1>
          {tr("pronunciation.resTitle", {
            v: tr(result.passed ? "pronunciation.pass" : "pronunciation.fail"),
            x: result.correct,
            y: result.counted,
          })}
        </h1>
        <p className="text-sm text-muted-foreground">{tr("pronunciation.lessonTitle", { u: step.unitNo, step: stepFull(locale, step) })}</p>
        {result.passed ? (
          <p className="pn-goal ok">
            <Award className="size-4" aria-hidden />
            {opened ? tr("pronunciation.resDone", { step: name, next: opened }) : tr("pronunciation.resDoneOnly", { step: name })}
          </p>
        ) : (
          <p className="pn-goal">
            <Target className="size-4" aria-hidden />
            {tr("pronunciation.resNeed", { next: nextName(locale, result, result.next) })}
          </p>
        )}
        {result.unitDone && (
          <p className="pn-goal ok">
            <Trophy className="size-4" aria-hidden />
            {tr("pronunciation.resUnitDone", { n: result.unitDone.unitNo, p: result.unitDone.average })}
          </p>
        )}
        {roadNode && result.passed && <RoadFinish node={roadNode} locale={locale} title={title} className="mt-2" />}
      </section>

      {result.wrong.length > 0 && (
        <section className="pn-panel pn-wrong">
          <h2>{tr("pronunciation.wrongList", { n: result.wrong.length })}</h2>
          <p className="text-sm text-muted-foreground">{tr("pronunciation.wrongSub")}</p>
          <ul className="pn-wl">
            {result.wrong.map((w) => (
              <li key={w.index} className="pn-wr">
                {w.audioUrl ? (
                  <button
                    type="button"
                    className="pn-ibtn pn-pb"
                    onClick={() => onPlay(w.audioUrl)}
                    aria-label={tr("pronunciation.listenAgain", { w: w.label })}
                  >
                    <Volume2 className="size-5" aria-hidden />
                  </button>
                ) : (
                  <span className="pn-ibtn" aria-hidden />
                )}
                <div>
                  <span className="flex flex-wrap items-center gap-2">
                    <b>{w.label}</b>
                    <span className="pn-chip-t mut">{tr(`pronunciation.type.${w.item.type}`)}</span>
                  </span>
                  <p>{tr("pronunciation.answer", { a: answerText(locale, w.item) })}</p>
                  <small className="text-muted-foreground">{w.item.why}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!(roadNode && result.passed) && (
        <div className="pn-rb">
          {result.passed ? (
            <>
              <button type="button" className="pn-btn pri" onClick={onContinue} data-testid="pn-continue">
                {tr("pronunciation.continue")}
                <ChevronRight className="size-4" aria-hidden />
              </button>
              {again}
            </>
          ) : (
            <>
              {again}
              {result.hasCards && step.cards.length > 0 && (
                <button type="button" className="pn-btn out" onClick={onCards}>
                  <BookOpen className="size-4" aria-hidden />
                  {tr("pronunciation.reviewCards")}
                </button>
              )}
              <Link href={roadNode ? ROAD_HREF : PRON_HREF} className="pn-btn ghost">
                {roadNode ? tr("road.finish.back") : tr("pronunciation.backPath")}
              </Link>
            </>
          )}
        </div>
      )}
      {roadNode && result.passed && <div className="pn-rb">{again}</div>}
    </>
  );
}
