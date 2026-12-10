"use client";

import { Sparkles } from "lucide-react";
import { withBold } from "@/features/vocabulary";
import { Button } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t } from "@exam-prep/i18n";
import { PROMPT_TEXT, type ExerciseProps } from "./review-exercises";

const ACTION = "h-11 rounded-2xl px-4";
const FIELD =
  "rounded-2xl border border-input bg-card outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 text-base";

export function TypingExercise({ step, review, locale }: ExerciseProps) {
  const tr = (key: string) => t(locale, key);
  const w = step.word;
  const { feedback, pending, hint, setHint, typed, setTyped, checkTyping, answer } = review;
  const letters = w.text.replace(/[^a-z]/gi, "").length;
  return (
    <>
      {w.definitionEn && <p>{w.definitionEn}</p>}
      <p className="font-medium text-primary-text">{w.meaningVi}</p>
      <p className="text-sm text-muted-foreground">{fill(tr("vocab.s.letters"), { pos: w.pos ?? "", n: letters }).replace(/^ · /, "")}</p>
      {hint > 0 && (
        <p className="text-sm text-muted-foreground">
          {tr("vocab.s.hintText")} <b className="text-foreground">{w.text.slice(0, hint)}</b>
          {"·".repeat(Math.max(0, w.text.length - hint))}
        </p>
      )}
      <input
        autoFocus
        value={typed}
        disabled={Boolean(feedback)}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !feedback) {
            e.preventDefault();
            checkTyping();
          }
        }}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label={tr("vocab.s.typeLabel")}
        className={cn("h-12 w-full px-4", FIELD, feedback && (feedback.ok ? "border-success" : "border-destructive"))}
      />
      {!feedback && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            variant="ghost"
            className={ACTION}
            disabled={hint >= w.text.length}
            onClick={() => setHint((h) => Math.min(w.text.length, h + 2))}
          >
            {tr("vocab.s.hint")}
          </Button>
          <Button variant="ghost" className={ACTION} disabled={pending} onClick={() => answer("again", { correct: false })}>
            {tr("vocab.s.dunno")}
          </Button>
          <Button className={cn(ACTION, "font-bold")} disabled={pending || !typed.trim()} onClick={checkTyping}>
            {tr("vocab.s.check")}
          </Button>
        </div>
      )}
    </>
  );
}

export function SentenceExercise({ step, review, locale }: ExerciseProps) {
  const tr = (key: string) => t(locale, key);
  const w = step.word;
  const { feedback, pending, sentence, setSentence, checkSentence, answer } = review;
  return (
    <>
      <p className={PROMPT_TEXT}>{withBold(tr("vocab.s.writeSentence"), w.text)}</p>
      {w.meaningVi && <p className="text-sm text-muted-foreground">{w.meaningVi}</p>}
      <textarea
        autoFocus
        value={sentence}
        maxLength={300}
        disabled={Boolean(feedback)}
        onChange={(e) => setSentence(e.target.value)}
        aria-label={tr("vocab.s.yourSentence")}
        className={cn("min-h-28 w-full field-sizing-content p-3", FIELD)}
      />
      {!feedback && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" className={ACTION} disabled={pending} onClick={() => answer("again", { correct: false })}>
            {tr("vocab.s.skip")}
          </Button>
          <Button className={cn(ACTION, "font-bold")} disabled={pending} onClick={checkSentence}>
            <Sparkles className="size-3.5" aria-hidden />
            {tr("vocab.s.grade")}
          </Button>
        </div>
      )}
    </>
  );
}
