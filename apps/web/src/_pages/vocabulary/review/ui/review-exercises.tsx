"use client";

import { Chip, KeywordText, ListenButtons, type SessionStep } from "@/features/vocabulary";
import { Button, KbdHint } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { RATINGS } from "../model/review-queue";
import type { ReviewSession } from "../model/use-review-session";

export const BIG_WORD = "text-[26px] font-bold leading-[34px] break-words";
export const PROMPT_TEXT = "text-[17px] font-medium leading-[26px]";

export type ExerciseProps = { step: SessionStep; review: ReviewSession; locale: Locale };

export const wordMeta = (w: SessionStep["word"]) =>
  [w.pos, w.ipaUs ? `/${w.ipaUs.replace(/^\/|\/$/g, "")}/` : null].filter(Boolean).join(" · ");

function WordHeading({ w }: { w: SessionStep["word"] }) {
  const meta = wordMeta(w);
  return (
    <>
      <p className={BIG_WORD}>{w.text}</p>
      {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
    </>
  );
}

export function IntroExercise({ step, review, locale }: ExerciseProps) {
  const w = step.word;
  const meta = wordMeta(w);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className={BIG_WORD}>{w.text}</p>
        {w.cefr && <Chip>{w.cefr}</Chip>}
      </div>
      {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
      <ListenButtons text={w.text} locale={locale} />
      {w.meaningVi && <p className="font-medium text-primary-text">{w.meaningVi}</p>}
      {w.definitionEn && <p>{w.definitionEn}</p>}
      {w.exampleEn && <p className="italic text-muted-foreground">{w.exampleEn}</p>}
      <div className="flex justify-end">
        <Button ref={review.nextRef} autoFocus size="form" className="rounded-2xl font-bold" onClick={review.next}>
          {t(locale, "vocab.s.next")}
          <KbdHint keys="Enter" />
        </Button>
      </div>
    </>
  );
}

export function FlipExercise({ step, review, locale }: ExerciseProps) {
  const tr = (key: string) => t(locale, key);
  const w = step.word;
  const recognition = step.direction === "recognition";
  const meaning = (
    <>
      <p className={recognition ? "font-medium text-primary-text" : PROMPT_TEXT}>{w.meaningVi}</p>
      {w.definitionEn && <p className={recognition ? undefined : "text-sm text-muted-foreground"}>{w.definitionEn}</p>}
    </>
  );
  return (
    <>
      {recognition ? <WordHeading w={w} /> : meaning}
      {!review.flipped ? (
        <div className="flex justify-end">
          <Button size="form" className="rounded-2xl font-bold" onClick={() => review.setFlipped(true)}>
            {tr("vocab.s.flip")}
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2 border-t pt-3">
            {recognition ? meaning : <WordHeading w={w} />}
            <ListenButtons text={w.text} locale={locale} />
            {w.exampleEn && <p className="italic text-muted-foreground">{w.exampleEn}</p>}
          </div>
          {!review.feedback && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RATINGS.map((r, i) => (
                <Button
                  key={r}
                  variant="card"
                  disabled={review.pending}
                  className={cn("h-auto min-h-14 flex-col gap-0 rounded-2xl py-2", r === "again" && "text-destructive")}
                  onClick={() => review.answer(r, { correct: r !== "again" })}
                >
                  <b>{tr(`vocab.rate.${r}`)}</b>
                  <small className="text-xs text-muted-foreground">{i + 1}</small>
                </Button>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

export function ChoiceExercise({ step, review, locale }: ExerciseProps) {
  const tr = (key: string) => t(locale, key);
  const w = step.word;
  const recognition = step.direction === "recognition";
  const { feedback, pending, picked, pick } = review;
  return (
    <>
      {recognition && w.hasEntry && w.exampleEn ? (
        <>
          <p className="text-[19px] leading-8" data-testid="context-sentence">
            <KeywordText text={w.exampleEn} forms={[w.text, ...w.variants, ...(w.forms ?? [])]} />
          </p>
          <p className="text-sm text-muted-foreground">{fill(tr("vocab.s.pickMeaningOf"), { w: w.text })}</p>
        </>
      ) : recognition ? (
        <>
          <p className={BIG_WORD}>{w.text}</p>
          <p className="text-sm text-muted-foreground">{tr("vocab.s.pickMeaning")}</p>
        </>
      ) : (
        <>
          <p className={PROMPT_TEXT}>{step.cloze || w.meaningVi}</p>
          <p className="text-sm text-muted-foreground">{tr(step.cloze ? "vocab.s.pickBlank" : "vocab.s.pickWord")}</p>
        </>
      )}
      <div className="flex flex-col gap-2">
        {(step.choices ?? []).map((choice, i) => (
          <button
            key={i}
            type="button"
            disabled={Boolean(feedback) || pending}
            onClick={() => pick(i)}
            className={cn(
              "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left hover:bg-muted disabled:cursor-default disabled:hover:bg-card",
              feedback && i === step.answer && "border-success bg-success/12 disabled:hover:bg-success/12",
              feedback && i === picked && i !== step.answer && "border-destructive bg-destructive/10 disabled:hover:bg-destructive/10",
            )}
          >
            <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold">{i + 1}</kbd>
            <span className="min-w-0 break-words">{choice}</span>
          </button>
        ))}
      </div>
    </>
  );
}
