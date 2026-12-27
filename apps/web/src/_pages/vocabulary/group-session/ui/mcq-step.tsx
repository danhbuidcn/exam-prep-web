"use client";

import { Check, X } from "lucide-react";
import { RETRY_STATES, RetryBox, SayButton, type RetryState } from "@/shared/ui";
import { useSavedState } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { fill, playAnswerSound, spokenSentence } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export function NextRow({ label, onNext, disabled }: { label: string; onNext: () => void; disabled?: boolean }) {
  return (
    <div className="flex justify-end">
      <Button size="form" className="rounded-2xl font-bold" disabled={disabled} onClick={onNext} autoFocus>
        {label}
      </Button>
    </div>
  );
}

export function Feedback({
  ok,
  why,
  answer,
  spoken,
  locale,
}: {
  ok: boolean;
  why?: string;
  answer?: string;
  spoken?: string | null;
  locale: Locale;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-1 rounded-2xl border px-4 py-3",
        ok ? "border-success/40 bg-success/8" : "border-destructive/40 bg-destructive/6",
      )}
    >
      <b className={cn("flex items-center gap-1.5", ok ? "text-success" : "text-destructive")}>
        {ok ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
        {t(locale, ok ? "wordGroups.s.correct" : "wordGroups.s.wrong")}
        {ok && spoken && <SayButton text={spoken} locale={locale} className="ml-auto" />}
      </b>
      {!ok && answer && <p className="text-sm">{fill(t(locale, "wordGroups.s.answerIs"), { a: answer })}</p>}
      {why && <p className="text-sm">{why}</p>}
    </div>
  );
}

export function McqStep({
  id,
  title,
  mcq,
  locale,
  onResult,
  onNext,
}: {
  id: string;
  title: string;
  mcq: { q: string; options: string[]; answer: number; whyVi: string };
  locale: Locale;
  onResult: (ok: boolean) => void;
  onNext: () => void;
}) {
  const [picked, setPicked] = useSavedState<number | null>(`pick:${id}`, null, (saved): saved is number => Number.isInteger(saved));
  const [second, setSecond] = useSavedState<number | null>(`pick2:${id}`, null, (saved): saved is number => Number.isInteger(saved));
  const [rs, setRs] = useSavedState<RetryState>(
    `retry:${id}`,
    "none",
    (saved): saved is RetryState => typeof saved === "string" && RETRY_STATES.includes(saved as RetryState),
  );
  const open = picked !== null && (rs === "none" || rs === "late" || rs === "shown");
  const locked = picked !== null && rs !== "again";
  const pick = (i: number) => {
    if (picked === null) {
      setPicked(i);
      setRs(i === mcq.answer ? "none" : "wrong");
      onResult(i === mcq.answer);
      playAnswerSound(i === mcq.answer);
    } else if (rs === "again" && i !== picked) {
      setSecond(i);
      setRs(i === mcq.answer ? "late" : "shown");
      playAnswerSound(i === mcq.answer);
    }
  };
  const wrongPick = (i: number) => (i === picked || i === second) && i !== mcq.answer;
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</span>
      <p className="text-[19px] font-semibold leading-7">{mcq.q}</p>
      <div className="flex flex-col gap-2">
        {mcq.options.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={locked || (rs === "again" && i === picked)}
            onClick={() => pick(i)}
            className={cn(
              "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left hover:bg-muted disabled:cursor-default disabled:hover:bg-card",
              open && i === mcq.answer && "border-success bg-success/12 disabled:hover:bg-success/12",
              wrongPick(i) && "border-destructive bg-destructive/10 disabled:hover:bg-destructive/10",
            )}
          >
            <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold">{i + 1}</kbd>
            <span className="min-w-0 break-words">{o}</span>
          </button>
        ))}
      </div>
      {rs === "wrong" && <RetryBox locale={locale} onAgain={() => setRs("again")} onShow={() => setRs("shown")} />}
      {open && (
        <Feedback
          ok={picked === mcq.answer || rs === "late"}
          why={mcq.whyVi}
          answer={mcq.options[mcq.answer]}
          spoken={spokenSentence(mcq.q, mcq.options[mcq.answer])}
          locale={locale}
        />
      )}
      {rs === "late" && <p className="text-sm text-muted-foreground">{t(locale, "retry.late")}</p>}
      <NextRow label={t(locale, "wordGroups.s.next")} onNext={onNext} disabled={!open} />
    </section>
  );
}
