"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { learningApiAction } from "@/shared/api";
import { useSavedState } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn, playAnswerSound } from "@/shared/lib";
import type { GroupDetail, GroupSentenceResult } from "@/features/vocabulary";

export function WriteStep({ id, group, locale, onNext }: { id: string; group: GroupDetail; locale: Locale; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  const [sentence, setSentence] = useSavedState(`${id}:sentence`, "", (saved): saved is string => typeof saved === "string");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<GroupSentenceResult | null>(null);
  const check = async () => {
    if (pending || !sentence.trim()) return;
    setPending(true);
    try {
      const graded = await learningApiAction<GroupSentenceResult>("POST", `/ielts/vocab/groups/${group.slug}/sentence`, {
        sentence: sentence.trim().slice(0, 300),
      });
      if (graded.status === "done") playAnswerSound(graded.grammarOk);
      setResult(graded);
    } catch {
      setResult({ status: "error", used: [] });
    } finally {
      setPending(false);
    }
  };
  const good = result?.status === "done" && result.grammarOk;
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("wordGroups.s.write")}</span>
      <p className="text-[19px] font-semibold leading-7">{group.exercises.write?.promptVi}</p>
      <p className="flex flex-wrap gap-1.5">
        {group.words.map((w) => (
          <span key={w.id} className="rounded-full bg-muted px-2.5 py-0.5 text-sm">
            {w.lemma}
          </span>
        ))}
      </p>
      <textarea
        autoFocus
        value={sentence}
        maxLength={300}
        onChange={(e) => {
          setSentence(e.target.value);
          setResult(null);
        }}
        aria-label={tr("wordGroups.s.writeBox")}
        className="min-h-28 w-full field-sizing-content rounded-2xl border border-input bg-card p-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      {result?.status === "few" && (
        <p role="status" className="text-sm text-destructive">
          {fill(tr("wordGroups.s.writeFew"), { n: result.used.length })}
        </p>
      )}
      {result?.status === "done" && (
        <div
          role="status"
          className={cn(
            "rounded-2xl border px-4 py-3 text-sm",
            good ? "border-success/40 bg-success/8" : "border-amber-500/50 bg-amber-500/10",
          )}
        >
          <b>{tr(good ? "wordGroups.s.writeOk" : "wordGroups.s.writeFix")}</b> ·{" "}
          {fill(tr("wordGroups.s.writeUsed"), { words: result.used.join(", ") })}
          {result.noteVi && <p className="mt-1">{result.noteVi}</p>}
        </div>
      )}
      {result && ["unavailable", "quota", "timeout", "error"].includes(result.status) && (
        <p role="status" className="text-sm text-muted-foreground">
          {tr("wordGroups.s.writeNoAi")}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" className="h-11 rounded-2xl px-4" onClick={onNext}>
          {tr("wordGroups.s.skip")}
        </Button>
        {result?.status === "done" ? (
          <Button className="h-11 rounded-2xl px-4 font-bold" onClick={onNext}>
            {tr("wordGroups.s.next")}
          </Button>
        ) : (
          <Button className="h-11 rounded-2xl px-4 font-bold" disabled={pending || !sentence.trim()} onClick={check}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {tr(pending ? "wordGroups.s.checking" : "wordGroups.s.check")}
          </Button>
        )}
      </div>
    </section>
  );
}
