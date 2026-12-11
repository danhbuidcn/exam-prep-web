"use client";

import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { primaryBtn } from "@/features/writing-speaking";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { CRITERIA, band, type Graded } from "../model/exam-types";

export function ExamNotice({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-3 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary-text">{icon}</span>
      <b>{title}</b>
      <p className="max-w-[36ch] text-sm text-muted-foreground">{body}</p>
      {action}
    </div>
  );
}

export function ExamFeedback({ last, nextLabel, onNext, locale }: { last: Graded; nextLabel: string; onNext: () => void; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <div className="flex w-full flex-col gap-3 text-left">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CRITERIA.map((c) => (
          <span key={c} className="flex min-w-0 flex-col gap-1 rounded-xl bg-muted p-2">
            <small className="text-xs text-muted-foreground">{tr(`writingSpeaking.exam.crit.${c}`)}</small>
            <b className="text-lg text-primary-text">{band(last.bands[c])}</b>
          </span>
        ))}
      </div>
      <p className="flex items-start gap-2 text-sm">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{last.comment}</span>
      </p>
      <div className="rounded-xl bg-primary/10 p-3">
        <small className="text-xs text-muted-foreground">{tr("writingSpeaking.exam.say")}</small>
        <p className="mt-1 text-sm">“{last.better_answer}”</p>
      </div>
      {!!last.mispronounced.length && (
        <p className="flex flex-wrap items-center gap-1.5 text-sm">
          <small className="text-xs text-muted-foreground">{tr("writingSpeaking.exam.pron")}</small>
          {last.mispronounced.map((m) => (
            <span key={m.word} title={m.tip} className="rounded-full bg-muted px-2.5 py-1 text-xs">
              {m.word}
              {m.ipa ? ` ${m.ipa}` : ""}
            </span>
          ))}
        </p>
      )}
      <button type="button" className={cn(primaryBtn, "self-center")} onClick={onNext}>
        {nextLabel}
      </button>
    </div>
  );
}
