"use client";

import { Check, Loader2, X } from "lucide-react";
import type { ExamQuestion } from "@exam-prep/core";
import { TAKE_COLUMN } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { StageExam } from "../model/use-stage-exam";
import { ExamTop, btnPri } from "./exam-chrome";

export function ExamQuestionView({ run, title, total, locale }: { run: StageExam; title: string; total: number; locale: Locale }) {
  const { exam, index, picks, left, error, stage, pick, next } = run;
  const q: ExamQuestion | undefined = exam?.questions[index];
  if (!q) return null;
  const picked = picks[index];
  const answered = picked != null;
  const last = index + 1 >= total;
  return (
    <div className="min-h-dvh bg-background" data-testid="exam-question">
      <ExamTop title={title} timer={left} inQuestion locale={locale} />
      <div className="flex items-center gap-3 border-b bg-card px-4 py-2 text-sm font-semibold">
        <span data-testid="exam-count">{fill(t(locale, "exam.q"), { i: index + 1, n: total })}</span>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <i className="block h-full rounded-full bg-primary" style={{ width: `${(index / total) * 100}%` }} />
        </div>
      </div>
      <main className={cn(TAKE_COLUMN, "mx-auto flex flex-col gap-3 p-4 sm:p-6")}>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {t(locale, q.kind === "vocab" ? "exam.vocabTag" : "exam.grammarTag")}
        </p>
        <h2 className="text-xl font-semibold leading-7" data-testid="exam-prompt">
          {q.kind === "vocab" ? fill(t(locale, "exam.wordQ"), { w: q.prompt }) : q.prompt}
        </h2>
        <div role="group" className="flex flex-col gap-2.5">
          {q.options.map((option, k) => {
            const right = answered && k === q.answer;
            const wrong = answered && k === picked && k !== q.answer;
            return (
              <button
                key={k}
                type="button"
                disabled={answered}
                onClick={() => pick(k)}
                data-testid="exam-option"
                data-right={right || undefined}
                className={cn(
                  "flex min-h-14 items-center gap-3 rounded-2xl border-2 bg-card px-4 py-2 text-left",
                  !answered && "hover:border-primary",
                  right && "border-success bg-success/10",
                  wrong && "border-warning bg-warning/10",
                  !right && !wrong && "border-border",
                )}
              >
                <span className="flex size-7 flex-none items-center justify-center rounded-lg bg-muted text-[13px] font-semibold">
                  {String.fromCharCode(65 + k)}
                </span>
                <span className="min-w-0 flex-1">{option}</span>
                {right && <Check className="size-[18px] text-success" aria-hidden />}
                {wrong && <X className="size-[18px] text-warning" aria-hidden />}
              </button>
            );
          })}
        </div>
        {answered && (
          <p role="status" className={cn("text-sm font-semibold", picked === q.answer ? "text-success" : "text-warning")}>
            {picked === q.answer ? t(locale, "exam.right") : fill(t(locale, "exam.wrong"), { a: q.options[q.answer] })}
            {q.explanation && <span className="mt-1 block font-normal text-muted-foreground">{q.explanation}</span>}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <button type="button" onClick={next} disabled={!answered || stage === "grading"} className={btnPri} data-testid="exam-next">
          {stage === "grading" && <Loader2 className="size-[18px] animate-spin" aria-hidden />}
          {t(locale, stage === "grading" ? "exam.grading" : last ? "exam.finish" : "exam.next")}
        </button>
      </main>
    </div>
  );
}
