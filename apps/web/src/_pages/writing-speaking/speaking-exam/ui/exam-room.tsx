"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock, Info, Loader2, Mic, Play, Square, User } from "lucide-react";
import type { ExamPlan } from "@exam-prep/core";
import { s4Action, s4Upload } from "@/shared/api";
import { RoadFinish } from "@/components/road/road-finish";
import { ConfirmDialog } from "@/components/ui/edit-dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { levelBars, useRecorder, type Recording } from "@/components/ws/use-recorder";
import { WsHeader, card, outlineBtn, primaryBtn } from "@/components/ws/ws-header";

const CRITERIA = ["fluency", "lexical", "grammar", "pronunciation"] as const;
type Crit = (typeof CRITERIA)[number];
type Graded = {
  bands: Record<Crit, number>;
  comment: string;
  better_answer: string;
  mispronounced: { word: string; ipa?: string; tip: string }[];
  overall: number;
};
type Outcome = { status: "done"; result: Graded } | { status: "too_short" | "noai" | "failed" } | { status: "quota"; scope: string };
type Summary = {
  bands: Record<Crit, number>;
  overall: number;
  focus: { criterion: Crit; comment: string };
  answers: { part: number; question: string; overall: number; comment: string; betterAnswer: string }[];
  mispronounced: Graded["mispronounced"];
};
type Phase = "ready" | "prep" | "rec" | "grading" | "fb" | "silent" | "short" | "quota" | "noai" | "failed";

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
const band = (n: number) => n.toFixed(1);

export function ExamRoom({
  plan,
  locale,
  exitHref,
  roadNode = null,
}: {
  plan: ExamPlan;
  locale: Locale;
  exitHref: string;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const qs = plan.questions;
  const [i, setI] = useState(0);
  const q = qs[i];
  const startPhase = (k: number): Phase => (qs[k].prepSeconds > 0 ? "prep" : "ready");
  const [phase, setPhase] = useState<Phase>(() => startPhase(0));
  const [prepLeft, setPrepLeft] = useState(qs[0].prepSeconds);
  const [graded, setGraded] = useState<{ part: 1 | 2 | 3; question: string; result: Graded }[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [leave, setLeave] = useState(false);
  const [loadFail, setLoadFail] = useState(false);
  const { mic, ensureStream, start, stop, recording, seconds, level } = useRecorder();
  const attempt = useRef<{ rec: Recording; transcript: string | null } | null>(null);

  const speak = useCallback((text: string) => {
    try {
      window.speechSynthesis?.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      u.rate = 0.95;
      window.speechSynthesis?.speak(u);
    } catch {}
  }, []);
  useEffect(() => {
    if (mic === "granted" && !summary) speak(q.cue ? q.cue.title : q.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, mic, summary]);
  useEffect(() => {
    if (phase !== "prep") return;
    const id = setInterval(() => setPrepLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const finish = useCallback(
    async (all: typeof graded) => {
      if (!all.length) return router.push(exitHref);
      try {
        setSummary(await s4Action<Summary>("POST", "/ielts/speaking/exam/finish", { answers: all }));
      } catch {
        setLoadFail(true);
      }
    },
    [exitHref, router],
  );

  const goNext = useCallback(
    (all: typeof graded) => {
      attempt.current = null;
      if (i + 1 >= qs.length) return void finish(all);
      setI(i + 1);
      setPrepLeft(qs[i + 1].prepSeconds);
      setPhase(startPhase(i + 1));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i, qs, finish],
  );

  const grade = useCallback(async () => {
    const a = attempt.current;
    if (!a) return;
    setPhase("grading");
    try {
      if (a.transcript === null) {
        const form = new FormData();
        form.append("durationMs", String(a.rec.durationMs));
        form.append("audio", new File([a.rec.blob], "answer.webm", { type: a.rec.mimeType }));
        const stt = await s4Upload<{ status: string; text?: string }>("/ielts/speaking/transcribe", form);
        if (stt.status !== "done") return setPhase("failed");
        a.transcript = stt.text ?? "";
      }
      const out = await s4Action<Outcome>("POST", "/ielts/speaking/exam/answer", {
        part: q.part,
        question: q.text,
        transcript: a.transcript,
        durationMs: a.rec.durationMs,
      });
      if (out.status === "done") {
        setGraded((g) => [...g, { part: q.part, question: q.text, result: out.result }]);
        return setPhase("fb");
      }
      setPhase(out.status === "too_short" ? "short" : out.status);
    } catch {
      setPhase("failed");
    }
  }, [q]);

  const record = async () => {
    window.speechSynthesis?.cancel();
    setPhase("rec");
    const r = await start(q.speakSeconds);
    if (!r) return setPhase(startPhase(i));
    if (r.silent) return setPhase("silent");
    attempt.current = { rec: r, transcript: null };
    void grade();
  };

  const header = (
    <WsHeader
      exit={{ label: tr("s4.list"), onClick: () => (summary || !graded.length ? router.push(exitHref) : setLeave(true)) }}
      title={tr("s4.exam.title")}
    >
      <span className="text-sm text-muted-foreground">{plan.mode === "quick" ? tr("s4.exam.quick") : tr("s4.exam.full")}</span>
    </WsHeader>
  );

  if (mic === "prompt" || mic === "denied" || mic === "unsupported") {
    return (
      <div className="min-h-screen">
        {header}
        <div className="mx-auto mt-10 max-w-md px-4">
          <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-text">
              <Mic className="size-8" aria-hidden />
            </span>
            {mic === "unsupported" ? (
              <p>{tr("s4.noMic")}</p>
            ) : (
              <>
                <h1 className="text-xl font-semibold">{tr(mic === "denied" ? "s4.micDeniedTitle" : "s4.micAskTitle")}</h1>
                <p className="text-sm text-muted-foreground">{tr(mic === "denied" ? "s4.micDeniedBody" : "s4.micAskBody")}</p>
                <button type="button" className={primaryBtn} onClick={() => void ensureStream()}>
                  {tr(mic === "denied" ? "s4.retry" : "s4.micAllow")}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loadFail) {
    return (
      <div className="min-h-screen">
        {header}
        <p role="alert" className="mx-auto mt-10 max-w-md rounded-xl bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
          {tr("s4.exam.loadFail")}
        </p>
      </div>
    );
  }

  if (summary)
    return (
      <div className="min-h-screen">
        {header}
        <ExamResult summary={summary} plan={plan} locale={locale} exitHref={exitHref} roadNode={roadNode} />
      </div>
    );

  const last = graded[graded.length - 1]?.result;
  const state = (icon: React.ReactNode, title: string, body: string, action: React.ReactNode) => (
    <div className="flex flex-col items-center gap-2 py-3 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary-text">{icon}</span>
      <b>{title}</b>
      <p className="max-w-[36ch] text-sm text-muted-foreground">{body}</p>
      {action}
    </div>
  );
  const nextLabel = tr(i + 1 >= qs.length ? "s4.exam.seeResult" : "s4.exam.next");

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <nav aria-label={tr("s4.exam.title")} className="flex items-center gap-3 border-b px-4 py-2 sm:px-6">
        <span className="flex gap-1.5">
          {qs.map((x, k) => (
            <span
              key={x.index}
              aria-current={k === i ? "step" : undefined}
              className={cn(
                "grid size-7 place-items-center rounded-full text-xs font-semibold",
                k === i
                  ? "bg-primary text-primary-foreground"
                  : k < i
                    ? "bg-primary/15 text-primary-text"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {k + 1}
            </span>
          ))}
        </span>
        <span className="text-xs text-muted-foreground">{fill(tr("s4.exam.qOf"), { a: i + 1, b: qs.length })}</span>
      </nav>
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-2 lg:gap-8">
        <section aria-label={tr("s4.exam.examiner")} className="min-w-0 space-y-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted">
              <User className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{fill(tr("s4.exam.examiner"), { p: q.part })}</p>
              <p className="text-xl font-semibold leading-snug [overflow-wrap:anywhere] sm:text-2xl">{q.text}</p>
            </div>
          </div>
          {q.cue && (
            <div className={card}>
              <p className="text-sm text-muted-foreground">{tr("s4.youShouldSay")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {q.cue.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" className={outlineBtn} onClick={() => speak(q.text)}>
            <Play className="size-4" aria-hidden />
            {tr("s4.exam.replay")}
          </button>
        </section>

        <section
          aria-label="Recorder"
          className="flex min-w-0 flex-col items-center gap-4 rounded-3xl border bg-card p-5 sm:p-8"
          aria-live="polite"
        >
          <div className="flex w-full items-center justify-between text-sm">
            <span className="text-muted-foreground">Part {q.part}</span>
            <span
              role="timer"
              className={cn("inline-flex items-center gap-1.5 font-semibold tabular-nums", phase === "rec" && "text-destructive")}
            >
              {phase === "prep" ? (
                fill(tr("s4.exam.prep"), { t: mmss(prepLeft) })
              ) : phase === "rec" ? (
                <>
                  <Mic className="size-4" aria-hidden />
                  {mmss(seconds)} / {mmss(q.speakSeconds)}
                </>
              ) : null}
            </span>
          </div>
          {(phase === "ready" || phase === "prep" || phase === "rec") && (
            <div className="flex h-16 w-full items-center justify-center gap-1" aria-hidden>
              {levelBars(recording ? level : 0).map((h, k) => (
                <i
                  key={k}
                  className={cn("w-1.5 rounded-full transition-[height] duration-100", recording ? "bg-primary" : "bg-muted")}
                  style={{ height: `${Math.round(h * 64)}px` }}
                />
              ))}
            </div>
          )}
          {phase === "rec" ? (
            <button
              type="button"
              onClick={stop}
              className={cn(primaryBtn, "h-14 min-w-44 bg-destructive text-white hover:bg-destructive/85")}
            >
              <Square className="size-4 fill-current" aria-hidden />
              {tr("s4.exam.stopSend")}
            </button>
          ) : phase === "ready" || phase === "prep" ? (
            <>
              <button type="button" onClick={() => void record()} className={cn(primaryBtn, "h-14 min-w-44")}>
                <Mic className="size-5" aria-hidden />
                {tr(q.part === 2 ? "s4.exam.startP2" : "s4.exam.start")}
              </button>
              <p className="max-w-sm text-center text-xs text-muted-foreground">
                {phase === "prep" ? tr("s4.exam.prepHint") : fill(tr("s4.exam.recHint"), { n: q.speakSeconds })}
              </p>
            </>
          ) : phase === "grading" ? (
            <div role="status" className="flex flex-col items-center gap-2 py-4 text-center">
              <Loader2 className="size-7 animate-spin text-primary-text" aria-hidden />
              <b>{tr("s4.exam.grading")}</b>
              <p className="text-sm text-muted-foreground">{tr("s4.exam.gradingHint")}</p>
            </div>
          ) : phase === "fb" && last ? (
            <div className="flex w-full flex-col gap-3 text-left">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CRITERIA.map((c) => (
                  <span key={c} className="flex min-w-0 flex-col gap-1 rounded-xl bg-muted p-2">
                    <small className="text-xs text-muted-foreground">{tr(`s4.exam.crit.${c}`)}</small>
                    <b className="text-lg text-primary-text">{band(last.bands[c])}</b>
                  </span>
                ))}
              </div>
              <p className="flex items-start gap-2 text-sm">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>{last.comment}</span>
              </p>
              <div className="rounded-xl bg-primary/10 p-3">
                <small className="text-xs text-muted-foreground">{tr("s4.exam.say")}</small>
                <p className="mt-1 text-sm">“{last.better_answer}”</p>
              </div>
              {!!last.mispronounced.length && (
                <p className="flex flex-wrap items-center gap-1.5 text-sm">
                  <small className="text-xs text-muted-foreground">{tr("s4.exam.pron")}</small>
                  {last.mispronounced.map((m) => (
                    <span key={m.word} title={m.tip} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                      {m.word}
                      {m.ipa ? ` ${m.ipa}` : ""}
                    </span>
                  ))}
                </p>
              )}
              <button type="button" className={cn(primaryBtn, "self-center")} onClick={() => goNext(graded)}>
                {nextLabel}
              </button>
            </div>
          ) : phase === "silent" ? (
            state(
              <Mic className="size-6" aria-hidden />,
              tr("s4.exam.silentTitle"),
              tr("s4.exam.silentBody"),
              <button type="button" className={primaryBtn} onClick={() => void record()}>
                {tr("s4.exam.again")}
              </button>,
            )
          ) : phase === "short" ? (
            state(
              <Mic className="size-6" aria-hidden />,
              tr("s4.exam.shortTitle"),
              tr("s4.exam.shortBody"),
              <button type="button" className={primaryBtn} onClick={() => void record()}>
                {tr("s4.exam.again")}
              </button>,
            )
          ) : phase === "failed" ? (
            state(
              <AlertCircle className="size-6" aria-hidden />,
              tr("s4.exam.failedTitle"),
              tr("s4.exam.failedBody"),
              <button type="button" className={primaryBtn} onClick={() => void grade()}>
                {tr("s4.exam.retry")}
              </button>,
            )
          ) : (
            state(
              phase === "quota" ? <Clock className="size-6" aria-hidden /> : <AlertCircle className="size-6" aria-hidden />,
              tr(`s4.exam.${phase}Title`),
              tr(`s4.exam.${phase}Body`),
              <div className="flex flex-wrap justify-center gap-2">
                {graded.length > 0 && (
                  <button type="button" className={outlineBtn} onClick={() => void finish(graded)}>
                    {tr("s4.exam.seeResult")}
                  </button>
                )}
                <button type="button" className={primaryBtn} onClick={() => router.push(exitHref)}>
                  {tr("s4.exam.toList")}
                </button>
              </div>,
            )
          )}
          {(phase === "short" || phase === "silent") && (
            <button
              type="button"
              className="text-sm text-muted-foreground underline-offset-2 hover:underline"
              onClick={() => goNext(graded)}
            >
              {tr("s4.exam.skipQ")}
            </button>
          )}
        </section>
      </div>
      <ConfirmDialog
        open={leave}
        onOpenChange={setLeave}
        title={tr("s4.exam.leaveTitle")}
        heading={tr("s4.exam.leaveBody")}
        closeLabel={tr("s4.close")}
        cancelLabel={tr("s4.stay")}
        confirmLabel={tr("s4.leave")}
        onConfirm={() => {
          stop();
          window.speechSynthesis?.cancel();
          router.push(exitHref);
        }}
      />
    </div>
  );
}

function ExamResult({
  summary,
  plan,
  locale,
  exitHref,
  roadNode,
}: {
  summary: Summary;
  plan: ExamPlan;
  locale: Locale;
  exitHref: string;
  roadNode: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">{tr("s4.exam.resultTitle")}</h1>
      <section className={cn(card, "flex flex-wrap items-center gap-5")}>
        <div>
          <small className="text-xs text-muted-foreground">{tr(plan.mode === "quick" ? "s4.exam.quick" : "s4.exam.full")}</small>
          <p className="text-4xl font-bold text-primary-text">{band(summary.overall)}</p>
        </div>
        <ul className="flex min-w-56 flex-1 flex-col gap-2">
          {CRITERIA.map((c) => (
            <li key={c} className="grid grid-cols-[6rem_1fr_auto] items-center gap-2 text-sm">
              <span>{tr(`s4.exam.crit.${c}`)}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted">
                <i className="block h-full rounded-full bg-primary" style={{ width: `${(summary.bands[c] / 9) * 100}%` }} />
              </span>
              <b className="tabular-nums">{band(summary.bands[c])}</b>
            </li>
          ))}
        </ul>
      </section>
      <section className={card}>
        <h2 className="text-base font-semibold">{tr("s4.exam.focus")}</h2>
        <p className="mt-1 text-sm">
          <b>{tr(`s4.exam.crit.${summary.focus.criterion}`)}.</b> {summary.focus.comment}
        </p>
      </section>
      {!!summary.mispronounced.length && (
        <section className={card}>
          <h2 className="text-base font-semibold">{tr("s4.exam.pron")}</h2>
          <p className="mt-2 flex flex-wrap gap-1.5">
            {summary.mispronounced.map((m) => (
              <span key={m.word} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                {m.word}
                {m.ipa ? ` ${m.ipa}` : ""}
              </span>
            ))}
          </p>
        </section>
      )}
      <section>
        <h2 className="text-base font-semibold">{tr("s4.exam.each")}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {summary.answers.map((a, k) => (
            <li key={k} className={cn(card, "flex items-start justify-between gap-3")}>
              <div className="min-w-0">
                <small className="text-xs text-muted-foreground">Part {a.part}</small>
                <p className="font-semibold [overflow-wrap:anywhere]">{a.question}</p>
                <p className="text-sm text-muted-foreground">{a.comment}</p>
              </div>
              <b className="text-lg text-primary-text tabular-nums">{band(a.overall)}</b>
            </li>
          ))}
        </ul>
      </section>
      {roadNode && <RoadFinish node={roadNode} locale={locale} title={tr("road.kind.speaking")} className={card} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={outlineBtn} onClick={() => window.location.reload()}>
          {tr("s4.exam.redo")}
        </button>
        <button type="button" className={primaryBtn} onClick={() => router.push(exitHref)}>
          {tr(roadNode ? "s4.exam.toRoad" : "s4.exam.toList")}
        </button>
      </div>
    </main>
  );
}
