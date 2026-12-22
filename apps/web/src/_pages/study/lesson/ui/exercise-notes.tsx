"use client";

import Link from "next/link";
import { AlertTriangle, Check, Clock, Info, Sparkles } from "lucide-react";
import type { LessonExercise } from "@exam-prep/core/src/modules/lesson/domain/types";
import { cn } from "@/shared/lib";
import type { StepAnswer } from "@/features/lesson-progress";

export type AiStatus = "idle" | "wait" | "unavailable" | "quota" | "failed";
export type Tr = (key: string, vars?: Record<string, string | number>) => string;

export const btnOutline =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border bg-card px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50";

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

export function ExerciseNotes({
  ex,
  answer,
  state,
  tries,
  ai,
  empty,
  tr,
  onSkip,
  onRetry,
}: {
  ex: LessonExercise;
  answer: StepAnswer | undefined;
  state: string;
  tries: number;
  ai: AiStatus;
  empty: boolean;
  tr: Tr;
  onSkip: () => void;
  onRetry: () => void;
}) {
  return (
    <>
      {empty && (
        <p className="text-sm text-warning" role="alert">
          {tr("lessons.ex.empty")}
        </p>
      )}

      {state === "ok" && ex.kind !== "open" && (
        <Note tone="ok" icon={Check}>
          <p>
            {tries === 1 ? tr("lessons.ex.correct") : tr("lessons.ex.correctLate")} {ex.why}
          </p>
        </Note>
      )}
      {state === "hint" && ex.kind !== "open" && (
        <Note tone="warn" icon={AlertTriangle} role="status">
          <p>{tr("lessons.ex.hint", { hint: ex.hint })}</p>
        </Note>
      )}
      {state === "reveal" && ex.kind !== "open" && (
        <Note tone="info" icon={Info}>
          <p>{tr("lessons.ex.reveal", { why: ex.why })}</p>
        </Note>
      )}
      {ex.kind === "open" && answer?.feedback && (
        <>
          <Note tone={answer.feedback.ok ? "ok" : "warn"} icon={answer.feedback.ok ? Check : AlertTriangle}>
            <p className="font-medium">{tr(answer.feedback.ok ? "lessons.ex.okLabel" : "lessons.ex.noLabel")}</p>
            <p>{answer.feedback.feedback_vi}</p>
          </Note>
          <Note tone="info" icon={Sparkles}>
            <p>
              <b>{tr("lessons.ex.better")}</b> {answer.feedback.better}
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
          <p>{tr("lessons.ex.waiting")}</p>
        </Note>
      )}
      {(ai === "unavailable" || ai === "quota") && (
        <Note tone="warn" icon={Clock} role="alert">
          <p>{tr(ai === "quota" ? "lessons.ex.quota" : "lessons.ex.unavailable")}</p>
          {ai === "unavailable" && (
            <Link href="/settings/keys" className="font-semibold underline">
              {tr("aiKeys.addLink")}
            </Link>
          )}
          <button type="button" className={btnOutline} onClick={onSkip}>
            {tr("lessons.ex.skip")}
          </button>
        </Note>
      )}
      {ai === "failed" && (
        <Note tone="err" icon={AlertTriangle} role="alert">
          <p>{tr("lessons.ex.failed")}</p>
          <button type="button" className={btnOutline} onClick={onRetry}>
            {tr("lessons.ex.retry")}
          </button>
        </Note>
      )}
    </>
  );
}
