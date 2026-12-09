"use client";

import { useState, useTransition } from "react";
import { Check, Mic, Square, X } from "lucide-react";
import { toast } from "sonner";
import { s4Action, s4Upload } from "@/shared/api";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { SaveChip } from "@/components/ws/result-parts";
import type { CardsView, RewriteCardView } from "@/components/ws/types";
import { useRecorder } from "@/components/ws/use-recorder";
import { card, chip, outlineBtn, primaryBtn } from "@/components/ws/ws-header";

type SentenceCard = Extract<RewriteCardView, { kind: "sentence" }>;
type VocabCard = Extract<RewriteCardView, { kind: "vocab" }>;
type CheckResult =
  | {
      status: "done";
      fixedCount: number;
      total: number;
      remaining: string[];
      feedback: string;
      xp: number;
      upgraded: string;
      keepPhrases: { phrase: string; meaning_vi: string }[];
    }
  | { status: "quota" | "unavailable" | "failed" };

function SayAgain({ onText, locale }: { onText: (text: string) => void; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { start, stop, recording, seconds } = useRecorder();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (recording) return stop();
    const r = await start(45);
    if (!r || r.silent) return toast.error(tr("s4.noSpeech"));
    setBusy(true);
    try {
      const form = new FormData();
      form.append("audio", new File([r.blob], "say.webm", { type: r.mimeType }));
      form.append("durationMs", String(Math.min(45_000, r.durationMs)));
      const res = await s4Upload<{ status: string; text?: string }>("/ielts/speaking/transcribe", form);
      if (res.status === "done" && res.text) onText(res.text);
      else toast.error(tr("s4.noSpeech"));
    } catch {
      toast.error(tr("s4.noSpeech"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      className={cn(outlineBtn, recording && "border-destructive text-destructive")}
      disabled={busy}
      onClick={() => void go()}
    >
      {recording ? <Square className="size-4 fill-current" aria-hidden /> : <Mic className="size-4" aria-hidden />}
      {recording ? fill(tr("s4.sayStop"), { t: `0:${String(seconds).padStart(2, "0")}` }) : tr("s4.sayAgain")}
    </button>
  );
}

function SentenceCardView({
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
        const res = await s4Action<CheckResult>("POST", `${base}/check`, { text, mode });
        if (res.status === "done") {
          setResult(res);
          if (res.xp) toast.success(fill(tr("s4.xpGained"), { n: res.xp }));
        } else toast.error(tr(res.status === "quota" ? "s4.quotaLocked" : "s4.checkFailed"));
      } catch {
        toast.error(tr("s4.checkFailed"));
      }
    });
  const reveal = () =>
    start(async () => {
      try {
        await s4Action("POST", `${base}/reveal`);
        setRevealed(true);
      } catch {
        toast.error(tr("s4.checkFailed"));
      }
    });

  const status = result ? (result.fixedCount >= result.total ? "all" : result.fixedCount > 0 ? "part" : "none") : null;
  return (
    <article className="space-y-3 rounded-2xl border p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={cn(chip, "border-primary/30 text-primary-text")}>
          {tr(`s4.short.${c.criterion === "lexical" ? "vocabulary" : c.criterion}`)}
        </span>
        <b>{tr(skill === "writing" ? "s4.youWrote" : "s4.youSaid")}</b>
        {c.start && <span className={cn(chip, "border-success/40 bg-success/10 text-success")}>{tr("s4.startHere")}</span>}
        {c.old && <span className={cn(chip, "text-muted-foreground")}>{tr("s4.oldCard")}</span>}
      </div>
      <p className="rounded-xl bg-destructive/8 px-3 py-2 text-sm">{c.original}</p>
      <p className="text-xs text-muted-foreground">{fill(tr("s4.issuesInSentence"), { n: c.issues.length })}</p>
      {!readOnly && (
        <>
          <textarea
            value={text}
            aria-label={tr("s4.rewriteLabel")}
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
              {canCheck ? tr("s4.checkMine") : tr("s4.quotaLocked")}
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
                {tr("s4.showAnswer")}
              </button>
            )}
          </div>
        </>
      )}
      {result && (
        <div className="space-y-2 rounded-xl bg-muted p-3 text-sm" role="status">
          <div className="flex flex-wrap items-center gap-2">
            <b>{fill(tr("s4.fixedXY"), { a: result.fixedCount, b: result.total })}</b>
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
              {tr(status === "all" ? "s4.fixedAll" : status === "part" ? "s4.fixedPart" : "s4.fixedNone")}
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
          <p className="text-xs font-semibold text-muted-foreground">{tr("s4.upgradedSample")}</p>
          <p className="text-success">{result.upgraded}</p>
          {result.keepPhrases.length > 0 && (
            <>
              <p className="text-xs font-semibold text-muted-foreground">{tr("s4.keepPhrases")}</p>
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
              {tr("s4.tryAgain")}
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
          <p className="text-xs text-muted-foreground">{tr("s4.answerNoXp")}</p>
        </div>
      )}
    </article>
  );
}

function VocabCardView({ c, canCheck, readOnly, locale }: { c: VocabCard; canCheck: boolean; readOnly: boolean; locale: Locale }) {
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
        const res = await s4Action<{ status: string; usesWord?: boolean; grammarOk?: boolean; noteVi?: string }>(
          "POST",
          `/ielts/feedback/${c.feedbackId}/cards/${c.key}/check`,
          { text, mode: "typed" },
        );
        if (res.status === "done") setNote({ ok: Boolean(res.usesWord && res.grammarOk), text: res.noteVi || tr("s4.sentenceOk") });
        else toast.error(tr(res.status === "quota" ? "s4.quotaLocked" : "s4.checkFailed"));
      } catch {
        toast.error(tr("s4.checkFailed"));
      }
    });
  return (
    <article className="space-y-3 rounded-2xl border p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn(chip, "border-primary/30 text-primary-text")}>{tr("s4.vocabCard")}</span>
        <b>{fill(tr("s4.weakPhrase"), { p: c.phrase, n: c.count })}</b>
      </div>
      <p className="flex flex-wrap items-center gap-2">
        {tr("s4.upgradeTo")} <b>{target}</b> <SaveChip text={target} sourceTitle="feedback" locale={locale} />
      </p>
      {!readOnly && (
        <>
          <p>{fill(tr("s4.makeItYours"), { p: target })}</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            aria-label={fill(tr("s4.makeItYours"), { p: target })}
            className="w-full rounded-xl border bg-background p-3"
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryBtn} disabled={!canCheck || pending || !text.trim()} onClick={check}>
              {canCheck ? tr("s4.check") : tr("s4.quotaLocked")}
            </button>
            <button type="button" className="h-11 px-3 font-medium hover:underline" onClick={() => setHidden(true)}>
              {tr("s4.skip")}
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

export function RewriteCards({ data, locale, readOnly = false }: { data: CardsView; locale: Locale; readOnly?: boolean }) {
  const tr = (key: string) => t(locale, key);
  const [all, setAll] = useState(false);
  const sentences = data.cards.filter((c): c is SentenceCard => c.kind === "sentence");
  const vocab = data.cards.filter((c): c is VocabCard => c.kind === "vocab");
  if (!data.cards.length) return null;
  const shown = all ? sentences : sentences.slice(0, 3);
  return (
    <section className={cn(card, "space-y-3")}>
      <div>
        <h2 className="font-semibold">{tr("s4.rewriteTitle")}</h2>
        <p className="text-xs text-muted-foreground">{tr("s4.rewriteHint")}</p>
      </div>
      {shown.map((c) => (
        <SentenceCardView
          key={`${c.feedbackId}-${c.key}`}
          c={c}
          skill={data.skill}
          canCheck={data.canCheck}
          readOnly={readOnly}
          locale={locale}
        />
      ))}
      {!all && sentences.length > 3 && (
        <button type="button" className="h-11 w-full rounded-xl border text-sm font-medium hover:bg-muted" onClick={() => setAll(true)}>
          {fill(tr("s4.showAll"), { n: sentences.length })}
        </button>
      )}
      {vocab.map((c) => (
        <VocabCardView key={c.key} c={c} canCheck={data.canCheck} readOnly={readOnly} locale={locale} />
      ))}
    </section>
  );
}
