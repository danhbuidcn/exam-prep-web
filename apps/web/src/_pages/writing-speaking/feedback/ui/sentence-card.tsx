"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { writingSpeakingApiAction } from "@/shared/api";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { SaveChip, chip, primaryBtn } from "@/features/writing-speaking";
import { CheckResult, SentenceCard } from "./rewrite-card-types";
import { SayAgain } from "./say-again";

export function SentenceCardView({
  c,
  skill,
  canCheck,
  readOnly,
  locale,
}: {
  c: SentenceCard;
  skill: "writing" | "speaking";
  canCheck: boolean;
  readOnly: boolean;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [text, setText] = useState(c.original);
  const [mode, setMode] = useState<"typed" | "spoken">("typed");
  const [result, setResult] = useState<Extract<CheckResult, { status: "done" }> | null>(
    c.last
      ? {
          status: "done",
          fixedCount: c.last.fixedCount,
          total: c.last.total,
          remaining: c.last.remaining,
          feedback: c.last.feedback,
          xp: 0,
          upgraded: c.upgraded,
          keepPhrases: c.keepPhrases,
        }
      : null,
  );
  const [revealed, setRevealed] = useState(c.revealed);
  const [pending, start] = useTransition();
  const base = `/ielts/feedback/${c.feedbackId}/cards/${c.key}`;

  const check = () =>
    start(async () => {
      try {
        const res = await writingSpeakingApiAction<CheckResult>("POST", `${base}/check`, { text, mode });
        if (res.status === "done") {
          setResult(res);
          if (res.xp) toast.success(fill(tr("writingSpeaking.xpGained"), { n: res.xp }));
        } else toast.error(tr(res.status === "quota" ? "writingSpeaking.quotaLocked" : "writingSpeaking.checkFailed"));
      } catch {
        toast.error(tr("writingSpeaking.checkFailed"));
      }
    });
  const reveal = () =>
    start(async () => {
      try {
        await writingSpeakingApiAction("POST", `${base}/reveal`);
        setRevealed(true);
      } catch {
        toast.error(tr("writingSpeaking.checkFailed"));
      }
    });

  const status = result ? (result.fixedCount >= result.total ? "all" : result.fixedCount > 0 ? "part" : "none") : null;
  return (
    <article className="space-y-3 rounded-2xl border p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={cn(chip, "border-primary/30 text-primary-text")}>
          {tr(`writingSpeaking.short.${c.criterion === "lexical" ? "vocabulary" : c.criterion}`)}
        </span>
        <b>{tr(skill === "writing" ? "writingSpeaking.youWrote" : "writingSpeaking.youSaid")}</b>
        {c.start && <span className={cn(chip, "border-success/40 bg-success/10 text-success")}>{tr("writingSpeaking.startHere")}</span>}
        {c.old && <span className={cn(chip, "text-muted-foreground")}>{tr("writingSpeaking.oldCard")}</span>}
      </div>
      <p className="rounded-xl bg-destructive/8 px-3 py-2 text-sm">{c.original}</p>
      <p className="text-xs text-muted-foreground">{fill(tr("writingSpeaking.issuesInSentence"), { n: c.issues.length })}</p>
      {!readOnly && (
        <>
          <textarea
            value={text}
            aria-label={tr("writingSpeaking.rewriteLabel")}
            onChange={(e) => {
              setText(e.target.value);
              setMode("typed");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && canCheck && !pending) {
                e.preventDefault();
                check();
              }
            }}
            rows={2}
            className="min-h-16 w-full field-sizing-content rounded-xl border bg-background p-3 text-sm"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={primaryBtn} disabled={!canCheck || pending || !text.trim()} onClick={check}>
              {canCheck ? tr("writingSpeaking.checkMine") : tr("writingSpeaking.quotaLocked")}
              {canCheck && <kbd className="hidden rounded bg-white/20 px-1.5 text-[11px] font-medium sm:inline">Ctrl+Enter</kbd>}
            </button>
            {skill === "speaking" && (
              <SayAgain
                locale={locale}
                onText={(s) => {
                  setText(s);
                  setMode("spoken");
                }}
              />
            )}
            {!revealed && (
              <button type="button" className="h-11 px-3 text-sm font-medium hover:underline" disabled={pending} onClick={reveal}>
                {tr("writingSpeaking.showAnswer")}
              </button>
            )}
          </div>
        </>
      )}
      {result && (
        <div className="space-y-2 rounded-xl bg-muted p-3 text-sm" role="status">
          <div className="flex flex-wrap items-center gap-2">
            <b>{fill(tr("writingSpeaking.fixedXY"), { a: result.fixedCount, b: result.total })}</b>
            <span
              className={cn(
                chip,
                status === "all"
                  ? "border-success/40 text-success"
                  : status === "part"
                    ? "border-warning/40 text-warning"
                    : "border-destructive/40 text-destructive",
              )}
            >
              {tr(
                status === "all"
                  ? "writingSpeaking.fixedAll"
                  : status === "part"
                    ? "writingSpeaking.fixedPart"
                    : "writingSpeaking.fixedNone",
              )}
            </span>
          </div>
          {result.feedback && <p>{result.feedback}</p>}
          <ul className="space-y-1">
            {c.issues.map((i) => {
              const ok = !result.remaining.includes(i.id) && (result.remaining.length > 0 || status === "all");
              return (
                <li key={i.id} className="flex items-center gap-2 text-xs">
                  {ok ? <Check className="size-3.5 text-success" aria-hidden /> : <X className="size-3.5 text-destructive" aria-hidden />}
                  <span className={ok ? "text-success" : "text-destructive"}>{i.quote}</span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs font-semibold text-muted-foreground">{tr("writingSpeaking.upgradedSample")}</p>
          <p className="text-success">{result.upgraded}</p>
          {result.keepPhrases.length > 0 && (
            <>
              <p className="text-xs font-semibold text-muted-foreground">{tr("writingSpeaking.keepPhrases")}</p>
              <div className="flex flex-wrap gap-1.5">
                {result.keepPhrases.map((k) => (
                  <SaveChip key={k.phrase} text={k.phrase} sourceTitle="feedback" locale={locale} />
                ))}
              </div>
            </>
          )}
          {status !== "all" && !readOnly && (
            <button
              type="button"
              className="text-sm font-medium text-primary-text hover:underline"
              onClick={() => {
                setResult(null);
                setText(c.original);
              }}
            >
              {tr("writingSpeaking.tryAgain")}
            </button>
          )}
        </div>
      )}
      {revealed && (
        <div className="space-y-2 rounded-xl border border-dashed p-3 text-sm">
          <p className="text-success">{c.upgraded}</p>
          <ul className="space-y-1 text-xs">
            {c.issues.map((i) => (
              <li key={i.id}>
                <del className="text-destructive">{i.quote}</del> → <ins className="text-success no-underline">{i.fix}</ins> ·{" "}
                <span className="text-muted-foreground">{i.why}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">{tr("writingSpeaking.answerNoXp")}</p>
        </div>
      )}
    </article>
  );
}
