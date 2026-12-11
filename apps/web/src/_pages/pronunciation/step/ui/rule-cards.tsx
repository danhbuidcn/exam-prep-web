"use client";

import { useRef } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Loader2, PenLine, Volume2 } from "lucide-react";
import type { PronCard, PronStepView } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { PronLessonRun } from "../model/use-pron-lesson";

function useCardNav(lesson: PronLessonRun, step: PronStepView) {
  const { card, setCard, start } = lesson;
  const lastCard = card >= step.cards.length - 1;
  const goCard = (d: number) => setCard((c) => Math.max(0, Math.min(step.cards.length - 1, c + d)));
  const toExercises = () => void start();
  return { lastCard, goCard, toExercises };
}

export function CardsBody({ lesson, step, locale }: { lesson: PronLessonRun; step: PronStepView; locale: Locale }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const { card, failed, play } = lesson;
  const { goCard } = useCardNav(lesson, step);
  const swipeX = useRef<number | null>(null);
  return (
    <>
      <section
        className="pn-panel pn-card"
        aria-roledescription="card"
        aria-label={tr("pronunciation.cardN", { x: card + 1, y: step.cards.length })}
        onPointerDown={(e) => (swipeX.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipeX.current == null) return;
          const dx = e.clientX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) >= 50) goCard(dx < 0 ? 1 : -1);
        }}
        data-testid="pn-card"
      >
        <RuleCard
          card={step.cards[card]}
          label={tr("pronunciation.cardN", { x: card + 1, y: step.cards.length })}
          locale={locale}
          onPlay={play}
        />
      </section>
      {step.cards.length > 1 && <p className="pn-hintline pn-swipe">{tr("pronunciation.swipe")}</p>}
      {failed === "start" && <p className="pn-hintline text-destructive">{tr("pronunciation.error")}</p>}
    </>
  );
}

export function CardsFoot({ lesson, step, locale }: { lesson: PronLessonRun; step: PronStepView; locale: Locale }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const { card, busy } = lesson;
  const { lastCard, goCard, toExercises } = useCardNav(lesson, step);
  return (
    <div className="pn-foot">
      <div className="pn-foot-in row">
        <div className="pn-cnav">
          <button
            type="button"
            className="pn-ibtn"
            onClick={() => goCard(-1)}
            disabled={card === 0}
            aria-label={tr("pronunciation.cardPrev")}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <span className="pn-dots" aria-label={tr("pronunciation.cardBar", { x: card + 1, y: step.cards.length })}>
            {step.cards.map((_, i) => (
              <i key={i} className={cn(i === card && "on")} />
            ))}
          </span>
          <button
            type="button"
            className="pn-ibtn"
            onClick={() => (lastCard ? toExercises() : goCard(1))}
            aria-label={tr("pronunciation.cardNext")}
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          className="pn-btn pri"
          onClick={() => (lastCard ? toExercises() : goCard(1))}
          disabled={busy === "start"}
          data-testid="pn-card-next"
        >
          {busy === "start" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            lastCard && <PenLine className="size-4" aria-hidden />
          )}
          {tr(lastCard ? "pronunciation.toExercises" : "pronunciation.next")}
        </button>
      </div>
    </div>
  );
}

function RuleCard({
  card,
  label,
  locale,
  onPlay,
}: {
  card: PronCard;
  label: string;
  locale: Locale;
  onPlay: (url: string | null) => void;
}) {
  return (
    <>
      <small className="pn-cn">
        <BookOpen className="size-3.5" aria-hidden />
        {label}
      </small>
      <h2>{card.heading}</h2>
      {card.body && <p className="pn-cp">{card.body}</p>}
      {card.split && (
        <div className="pn-split">
          {card.split.map(([letters, sound], i) => (
            <span key={i} className="pn-sp">
              <b>{letters}</b>
              <small>{sound}</small>
            </span>
          ))}
        </div>
      )}
      <ul className="pn-exl">
        {card.examples.map((ex) => (
          <li key={`${ex.word}${ex.ipa}`}>
            {ex.audioUrl ? (
              <button
                type="button"
                className="pn-ibtn pn-pb"
                onClick={() => onPlay(ex.audioUrl)}
                aria-label={fill(t(locale, "pronunciation.listen"), { w: ex.word })}
              >
                <Volume2 className="size-5" aria-hidden />
              </button>
            ) : (
              <span className="pn-ibtn" aria-hidden />
            )}
            <span className="pn-ew">
              <b>{ex.word}</b>
              <span className="pn-i">{ex.ipa}</span>
            </span>
            {ex.note && <small>{ex.note}</small>}
          </li>
        ))}
      </ul>
    </>
  );
}
