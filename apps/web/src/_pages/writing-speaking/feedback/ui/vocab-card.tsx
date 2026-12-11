"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { writingSpeakingApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { SaveChip } from "@/features/writing-speaking";
import { chip, primaryBtn } from "@/features/writing-speaking";
import { VocabCard } from "./rewrite-card-types";

export function VocabCardView({ c, canCheck, readOnly, locale }: { c: VocabCard; canCheck: boolean; readOnly: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const target = c.alternatives[0] ?? c.phrase;
  const [text, setText] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [hidden, setHidden] = useState(false);
  const [pending, start] = useTransition();
  if (hidden) return null;
  const check = () =>
    start(async () => {
      try {
        const res = await writingSpeakingApiAction<{ status: string; usesWord?: boolean; grammarOk?: boolean; noteVi?: string }>(
          "POST",
          `/ielts/feedback/${c.feedbackId}/cards/${c.key}/check`,
          { text, mode: "typed" },
        );
        if (res.status === "done")
          setNote({ ok: Boolean(res.usesWord && res.grammarOk), text: res.noteVi || tr("writingSpeaking.sentenceOk") });
        else toast.error(tr(res.status === "quota" ? "writingSpeaking.quotaLocked" : "writingSpeaking.checkFailed"));
      } catch {
        toast.error(tr("writingSpeaking.checkFailed"));
      }
    });
  return (
    <article className="space-y-3 rounded-2xl border p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn(chip, "border-primary/30 text-primary-text")}>{tr("writingSpeaking.vocabCard")}</span>
        <b>{fill(tr("writingSpeaking.weakPhrase"), { p: c.phrase, n: c.count })}</b>
      </div>
      <p className="flex flex-wrap items-center gap-2">
        {tr("writingSpeaking.upgradeTo")} <b>{target}</b> <SaveChip text={target} sourceTitle="feedback" locale={locale} />
      </p>
      {!readOnly && (
        <>
          <p>{fill(tr("writingSpeaking.makeItYours"), { p: target })}</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            aria-label={fill(tr("writingSpeaking.makeItYours"), { p: target })}
            className="w-full rounded-xl border bg-background p-3"
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryBtn} disabled={!canCheck || pending || !text.trim()} onClick={check}>
              {canCheck ? tr("writingSpeaking.check") : tr("writingSpeaking.quotaLocked")}
            </button>
            <button type="button" className="h-11 px-3 font-medium hover:underline" onClick={() => setHidden(true)}>
              {tr("writingSpeaking.skip")}
            </button>
          </div>
          {note && (
            <p role="status" className={cn("rounded-xl px-3 py-2", note.ok ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>
              {note.text}
            </p>
          )}
        </>
      )}
    </article>
  );
}
