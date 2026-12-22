"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, Clock, Loader2, Mic, Square } from "lucide-react";
import { outlineBtn, primaryBtn } from "@/features/writing-speaking";
import { cn, fill, levelBars } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { mmss } from "../model/exam-types";
import type { ExamRoomState } from "../model/use-exam-room";
import { ExamFeedback, ExamNotice } from "./exam-feedback";

function RecorderBody({ room, exitHref, locale }: { room: ExamRoomState; exitHref: string; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const { phase, q, graded, recorder, record, grade, finish, goNext, isLast } = room;
  const last = graded[graded.length - 1]?.result;
  const again = (
    <button type="button" className={primaryBtn} onClick={() => void record()}>
      {tr("writingSpeaking.exam.again")}
    </button>
  );
  if (phase === "rec")
    return (
      <button
        type="button"
        onClick={recorder.stop}
        className={cn(primaryBtn, "h-14 min-w-44 bg-destructive text-white hover:bg-destructive/85")}
      >
        <Square className="size-4 fill-current" aria-hidden />
        {tr("writingSpeaking.exam.stopSend")}
      </button>
    );
  if (phase === "ready" || phase === "prep")
    return (
      <>
        <button type="button" onClick={() => void record()} className={cn(primaryBtn, "h-14 min-w-44")}>
          <Mic className="size-5" aria-hidden />
          {tr(q.part === 2 ? "writingSpeaking.exam.startP2" : "writingSpeaking.exam.start")}
        </button>
        <p className="max-w-sm text-center text-xs text-muted-foreground">
          {phase === "prep" ? tr("writingSpeaking.exam.prepHint") : fill(tr("writingSpeaking.exam.recHint"), { n: q.speakSeconds })}
        </p>
      </>
    );
  if (phase === "grading")
    return (
      <div role="status" className="flex flex-col items-center gap-2 py-4 text-center">
        <Loader2 className="size-7 animate-spin text-primary-text" aria-hidden />
        <b>{tr("writingSpeaking.exam.grading")}</b>
        <p className="text-sm text-muted-foreground">{tr("writingSpeaking.exam.gradingHint")}</p>
      </div>
    );
  if (phase === "fb" && last)
    return (
      <ExamFeedback
        last={last}
        nextLabel={tr(isLast ? "writingSpeaking.exam.seeResult" : "writingSpeaking.exam.next")}
        onNext={goNext}
        locale={locale}
      />
    );
  if (phase === "silent" || phase === "short")
    return (
      <ExamNotice
        icon={<Mic className="size-6" aria-hidden />}
        title={tr(`writingSpeaking.exam.${phase}Title`)}
        body={tr(`writingSpeaking.exam.${phase}Body`)}
        action={again}
      />
    );
  if (phase === "failed")
    return (
      <ExamNotice
        icon={<AlertCircle className="size-6" aria-hidden />}
        title={tr("writingSpeaking.exam.failedTitle")}
        body={tr("writingSpeaking.exam.failedBody")}
        action={
          <button type="button" className={primaryBtn} onClick={() => void grade()}>
            {tr("writingSpeaking.exam.retry")}
          </button>
        }
      />
    );
  return (
    <ExamNotice
      icon={phase === "quota" ? <Clock className="size-6" aria-hidden /> : <AlertCircle className="size-6" aria-hidden />}
      title={tr(`writingSpeaking.exam.${phase}Title`)}
      body={tr(`writingSpeaking.exam.${phase}Body`)}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {graded.length > 0 && (
            <button type="button" className={outlineBtn} onClick={() => void finish()}>
              {tr("writingSpeaking.exam.seeResult")}
            </button>
          )}
          {phase === "noai" && (
            <button type="button" className={outlineBtn} onClick={() => router.push("/settings/keys")}>
              {tr("aiKeys.addLink")}
            </button>
          )}
          <button type="button" className={primaryBtn} onClick={() => router.push(exitHref)}>
            {tr("writingSpeaking.exam.toList")}
          </button>
        </div>
      }
    />
  );
}

export function ExamRecorder({ room, exitHref, locale }: { room: ExamRoomState; exitHref: string; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { phase, q, prepLeft, recorder, goNext } = room;
  return (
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
            fill(tr("writingSpeaking.exam.prep"), { t: mmss(prepLeft) })
          ) : phase === "rec" ? (
            <>
              <Mic className="size-4" aria-hidden />
              {mmss(recorder.seconds)} / {mmss(q.speakSeconds)}
            </>
          ) : null}
        </span>
      </div>
      {(phase === "ready" || phase === "prep" || phase === "rec") && (
        <div className="flex h-16 w-full items-center justify-center gap-1" aria-hidden>
          {levelBars(recorder.recording ? recorder.level : 0).map((h, k) => (
            <i
              key={k}
              className={cn("w-1.5 rounded-full transition-[height] duration-100", recorder.recording ? "bg-primary" : "bg-muted")}
              style={{ height: `${Math.round(h * 64)}px` }}
            />
          ))}
        </div>
      )}
      <RecorderBody room={room} exitHref={exitHref} locale={locale} />
      {(phase === "short" || phase === "silent") && (
        <button type="button" className="text-sm text-muted-foreground underline-offset-2 hover:underline" onClick={goNext}>
          {tr("writingSpeaking.exam.skipQ")}
        </button>
      )}
    </section>
  );
}
