"use client";

import { Button, KbdHint } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { DictationRun } from "../model/use-dictation-run";

export function CheckPanel({ d, hint, locale }: { d: DictationRun; hint: () => void; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { graded, fix, nextRef, pending, next, isLast, filled, positions, check } = d;
  const allOk = graded ? graded.marks.every(Boolean) : false;
  return graded ? (
    <div
      className={cn(
        "space-y-2 rounded-2xl border p-4",
        allOk ? "border-success/40 bg-success/10" : "border-destructive/40 bg-destructive/8",
      )}
    >
      <b lang="en" className={cn("block", allOk ? "text-success" : "text-destructive")}>
        {graded.text}
      </b>
      <p>{graded.vi}</p>
      <p className="text-sm text-muted-foreground">
        {fill(tr("dictation.score"), { x: graded.correct, y: graded.total, xp: graded.firstScore?.xp ?? 0 })}
        {!allOk && ` · ${tr("dictation.fixNote")}`}
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        {!allOk && (
          <Button variant="card" size="form" onClick={fix}>
            {tr("dictation.fix")}
          </Button>
        )}
        <Button ref={nextRef} size="form" className="font-bold" disabled={pending} onClick={next}>
          {tr(isLast ? "dictation.toSummary" : "dictation.next")}
        </Button>
      </div>
    </div>
  ) : (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-muted-foreground" aria-live="polite">
        {fill(tr("dictation.filled"), { x: filled, y: positions.length })}
      </span>
      <span className="flex gap-2">
        <Button variant="ghost" className="h-11 px-4 font-semibold" onClick={hint} onPointerDown={(e) => e.preventDefault()}>
          {tr("dictation.hint")}
        </Button>
        <Button size="form" className="font-bold" disabled={pending} onClick={check}>
          {tr("dictation.check")}
          <KbdHint keys="Enter" />
        </Button>
      </span>
    </div>
  );
}
