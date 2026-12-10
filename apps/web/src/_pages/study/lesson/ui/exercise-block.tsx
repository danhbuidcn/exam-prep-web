"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Check, Clock, Info, Sparkles, Volume2 } from "lucide-react";
import type { LessonExercise } from "@exam-prep/core/src/modules/lesson/domain/types";
import { attemptResult, gradeChoice, gradeLessonDictation, gradeShort, isStepDone } from "@exam-prep/core/src/modules/lesson/domain/grade";
import { checkLessonAnswerAction } from "@/shared/api";
import { useCtrlReplay } from "@/shared/ui";
import { cn } from "@/shared/lib";
import type { StepAnswer } from "@/features/lesson-progress";

type AiStatus = "idle" | "wait" | "unavailable" | "quota" | "failed";
type Tr = (key: string, vars?: Record<string, string | number>) => string;

const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/85 disabled:opacity-50";
const btnOutline =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border bg-card px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50";
const input = "min-h-11 w-full min-w-0 rounded-xl border bg-background px-3 py-2 text-base disabled:opacity-70";

function speak(text: string, rate: number): boolean {
  const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
  if (!synth) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = rate;
  synth.speak(u);
  return true;
}

function Note({
  tone,
  icon: Icon,
  children,
  role,
}: {
  tone: "ok" | "warn" | "info" | "err";
  icon: typeof Check;
  children: React.ReactNode;
  role?: string;
}) {
  const toneClass = {
    ok: "bg-success/12 text-success",
    warn: "bg-warning/12 text-warning",
    info: "bg-primary/10 text-foreground",
    err: "bg-destructive/10 text-destructive",
  }[tone];
  return (
    <div role={role} className={cn("flex flex-wrap items-start gap-2 rounded-xl px-3 py-2 text-sm", toneClass)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 space-y-1 break-words">{children}</div>
    </div>
  );
}

export function ExerciseBlock({
  code,
  ex,
  answer,
  active,
  tr,
  onResolve,
}: {
  code: string;
  ex: LessonExercise;
  answer: StepAnswer | undefined;
  active: boolean;
  tr: Tr;
  onResolve: (a: StepAnswer) => void;
}) {
  const [text, setText] = useState("");
  const [ai, setAi] = useState<AiStatus>("idle");
  const [empty, setEmpty] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const state = answer?.state ?? "none";
  const done = isStepDone(state);
  const locked = done || !active || ai === "wait";
  const lastRate = useRef(0.9);
  const play = (rate: number) => {
    lastRate.current = rate;
    if (ex.kind === "dictation") setAudioError(!speak(ex.sentence, rate));
  };
  useCtrlReplay(() => play(lastRate.current), ex.kind === "dictation" && !locked);
  const tries = answer?.tries ?? 0;
  const shown = done ? String(answer?.value ?? "") : text;

  const submitText = () => {
    const value = text.trim();
    if (!value) return setEmpty(true);
    setEmpty(false);
    if (ex.kind === "short") onResolve({ ...attemptResult(tries, gradeShort(ex, value)), value });
    else if (ex.kind === "dictation") onResolve({ ...attemptResult(tries, gradeLessonDictation(ex, value).ok), value });
  };

  const submitOpen = async () => {
    if (ex.kind !== "open") return;
    const value = text.trim();
    if (!value) return setEmpty(true);
    setEmpty(false);
    setAi("wait");
    try {
      const res = await checkLessonAnswerAction(code, ex.id, value);
      if (res.status === "done") {
        setAi("idle");
        onResolve({ state: res.result.ok ? "ok" : "reveal", tries: 1, value, feedback: res.result });
      } else setAi(res.status === "unavailable" || res.status === "quota" ? res.status : "failed");
    } catch {
      setAi("failed");
    }
  };

  const skip = () => {
    setAi("idle");
    onResolve({ state: "reveal", tries: 1, value: text.trim() });
  };

  return (
    <div className="mt-3 space-y-3">
      {ex.kind === "choice" && (
        <div className="flex flex-col gap-2">
          {ex.options.map((opt, k) => {
            const picked = answer?.value === k && state !== "none";
            const correct = k === ex.answer;
            const tone = picked
              ? gradeChoice(ex, k)
                ? "border-success bg-success/12"
                : "border-destructive bg-destructive/10"
              : state === "reveal" && correct
                ? "border-success bg-success/12"
                : "bg-card hover:bg-muted";
            return (
              <button
                key={k}
                type="button"
                disabled={locked}
                onClick={() => onResolve({ ...attemptResult(tries, gradeChoice(ex, k)), value: k })}
                aria-pressed={picked}
                className={cn("min-h-11 rounded-xl border px-3 py-2 text-left text-sm disabled:opacity-100", tone)}
              >
                <b>{"ABCD"[k]}.</b> {opt}
              </button>
            );
          })}
        </div>
      )}

      {ex.kind === "dictation" && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={locked} className={btnOutline} onClick={() => play(0.9)}>
            <Volume2 className="size-4" aria-hidden />
            {tr("ex.play")}
          </button>
          <button type="button" disabled={locked} className={btnOutline} onClick={() => play(0.6)}>
            {tr("ex.playSlow")}
          </button>
          {audioError && (
            <p className="w-full text-sm text-warning" role="alert">
              {tr("ex.noAudio")}
            </p>
          )}
        </div>
      )}

      {(ex.kind === "short" || ex.kind === "dictation") && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className={input}
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={tr("ex.answerLabel")}
            placeholder={tr(ex.kind === "short" ? "ex.typeShort" : "ex.typeDictation")}
            value={shown}
            disabled={locked}
            onChange={(e) => {
              setText(e.target.value);
              setEmpty(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !locked) submitText();
            }}
          />
          {!locked && (
            <button type="button" className={btnPrimary} onClick={submitText}>
              {tr("ex.check")}
            </button>
          )}
        </div>
      )}

      {ex.kind === "open" && (
        <div className="space-y-2">
          <textarea
            className={cn(input, "resize-y")}
            rows={3}
            aria-label={tr("ex.answerLabel")}
            placeholder={tr("ex.typeOpen")}
            value={done ? String(answer?.value ?? "") : text}
            disabled={locked}
            onChange={(e) => {
              setText(e.target.value);
              setEmpty(false);
            }}
          />
          {!locked && (
            <button type="button" className={btnPrimary} onClick={submitOpen}>
              <Sparkles className="size-4" aria-hidden />
              {tr("ex.send")}
            </button>
          )}
        </div>
      )}

      {empty && (
        <p className="text-sm text-warning" role="alert">
          {tr("ex.empty")}
        </p>
      )}

      {state === "ok" && ex.kind !== "open" && (
        <Note tone="ok" icon={Check}>
          <p>
            {tries === 1 ? tr("ex.correct") : tr("ex.correctLate")} {ex.why}
          </p>
        </Note>
      )}
      {state === "hint" && ex.kind !== "open" && (
        <Note tone="warn" icon={AlertTriangle} role="status">
          <p>{tr("ex.hint", { hint: ex.hint })}</p>
        </Note>
      )}
      {state === "reveal" && ex.kind !== "open" && (
        <Note tone="info" icon={Info}>
          <p>{tr("ex.reveal", { why: ex.why })}</p>
        </Note>
      )}
      {ex.kind === "open" && answer?.feedback && (
        <>
          <Note tone={answer.feedback.ok ? "ok" : "warn"} icon={answer.feedback.ok ? Check : AlertTriangle}>
            <p className="font-medium">{tr(answer.feedback.ok ? "ex.okLabel" : "ex.noLabel")}</p>
            <p>{answer.feedback.feedback_vi}</p>
          </Note>
          <Note tone="info" icon={Sparkles}>
            <p>
              <b>{tr("ex.better")}</b> {answer.feedback.better}
            </p>
          </Note>
        </>
      )}
      {ex.kind === "open" && state === "reveal" && !answer?.feedback && (
        <Note tone="info" icon={Info}>
          <p>{ex.hint}</p>
        </Note>
      )}
      {ai === "wait" && (
        <Note tone="info" icon={Sparkles} role="status">
          <p>{tr("ex.waiting")}</p>
        </Note>
      )}
      {(ai === "unavailable" || ai === "quota") && (
        <Note tone="warn" icon={Clock} role="alert">
          <p>{tr(ai === "quota" ? "ex.quota" : "ex.unavailable")}</p>
          <button type="button" className={btnOutline} onClick={skip}>
            {tr("ex.skip")}
          </button>
        </Note>
      )}
      {ai === "failed" && (
        <Note tone="err" icon={AlertTriangle} role="alert">
          <p>{tr("ex.failed")}</p>
          <button type="button" className={btnOutline} onClick={submitOpen}>
            {tr("ex.retry")}
          </button>
        </Note>
      )}
    </div>
  );
}
