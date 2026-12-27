"use client";

import { Button, KbdHint, SayButton } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t } from "@exam-prep/i18n";
import type { ReviewFeedback as Feedback } from "../model/review-queue";
import type { ExerciseProps } from "./review-exercises";

const feedbackTitle = (f: Feedback) =>
  f.later ? "vocab.s.gradeLater" : !f.ok ? "vocab.s.wrong" : f.hint ? "vocab.s.correctHint" : "vocab.s.correct";

export function ReviewFeedback({ feedback, step, review, locale }: ExerciseProps & { feedback: Feedback }) {
  const tr = (key: string) => t(locale, key);
  const w = step.word;
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-1.5 rounded-2xl border px-4 py-3.5",
        feedback.later
          ? "border-amber-500/50 bg-amber-500/10"
          : feedback.ok
            ? "border-success/40 bg-success/8"
            : "border-destructive/40 bg-destructive/6",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <b className={feedback.later ? "text-warning" : feedback.ok ? "text-success" : "text-destructive"}>{tr(feedbackTitle(feedback))}</b>
        {feedback.ok && !feedback.later && step.exercise !== "flip" && <SayButton text={w.exampleEn || w.text} locale={locale} />}
      </div>
      {feedback.msg && <p className="text-sm">{feedback.msg}</p>}
      {!feedback.ok && (
        <p className="text-sm">
          {tr("vocab.s.answer")} <b>{w.text}</b>
        </p>
      )}
      <p className="text-sm">
        {w.meaningVi}
        {w.exampleEn && <span className="italic text-muted-foreground"> · {w.exampleEn}</span>}
      </p>
      {!!w.collocations?.length && <p className="text-sm text-muted-foreground">{w.collocations.join(" · ")}</p>}
      {feedback.nextDays !== undefined && (
        <p className="text-xs text-muted-foreground">
          {fill(tr("vocab.s.nextIn"), { n: feedback.nextDays })}
          {feedback.comesBack && ` · ${tr("vocab.s.comesBack")}`}
        </p>
      )}
      <div className="flex justify-end">
        <Button ref={review.nextRef} size="form" className="rounded-2xl font-bold" onClick={review.next}>
          {tr("vocab.s.next")}
          <KbdHint keys="Enter" />
        </Button>
      </div>
    </div>
  );
}
