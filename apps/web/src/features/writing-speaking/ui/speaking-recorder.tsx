"use client";

import { Mic, Square } from "lucide-react";
import { cn, fill, levelBars } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { MAX_SECONDS, type SpeakingSession } from "../model/use-speaking-session";
import { outlineBtn, primaryBtn } from "./writing-speaking-header";

export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

function RecorderTimer({ session, locale }: { session: SpeakingSession; locale: Locale }) {
  const { phase, prepLeft, last, q, recorder } = session;
  if (phase === "prep") return <>{fill(t(locale, "writingSpeaking.prepare"), { t: mmss(prepLeft) })}</>;
  if (phase === "done" && last) return <>{fill(t(locale, "writingSpeaking.recorded"), { t: mmss(Math.round(last.durationMs / 1000)) })}</>;
  return (
    <>
      {phase === "rec" && <Mic className="size-4" aria-hidden />}
      {mmss(recorder.seconds)} / {mmss(MAX_SECONDS[q.part])}
    </>
  );
}

function RecorderActions({ session, locale }: { session: SpeakingSession; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { phase, last, q, finishing, recorder, record, upload, isLast } = session;
  if (phase === "rec")
    return (
      <button
        type="button"
        onClick={recorder.stop}
        className={cn(primaryBtn, "h-14 min-w-44 bg-destructive text-white hover:bg-destructive/85")}
      >
        <Square className="size-4 fill-current" aria-hidden />
        {tr("writingSpeaking.stop")}
      </button>
    );
  if (phase === "done")
    return (
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={outlineBtn} onClick={() => void record()}>
          {tr("writingSpeaking.recordAgain")}
        </button>
        <button type="button" className={primaryBtn} onClick={() => last && void upload(last)}>
          {isLast ? tr("writingSpeaking.submit") : tr("writingSpeaking.nextPart")}
        </button>
      </div>
    );
  if (phase === "uploading")
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {finishing ? tr("writingSpeaking.finishing") : tr("writingSpeaking.uploading")}
      </p>
    );
  if (phase === "uploadErr")
    return (
      <div role="alert" className="flex flex-col items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
        {tr("writingSpeaking.uploadErr")}
        <button type="button" className={outlineBtn} onClick={() => last && void upload(last)}>
          {tr("writingSpeaking.retryUpload")}
        </button>
      </div>
    );
  return (
    <>
      <button type="button" onClick={() => void record()} disabled={finishing} className={cn(primaryBtn, "h-14 min-w-44")}>
        <Mic className="size-5" aria-hidden />
        {q.part === 2 ? tr("writingSpeaking.startSpeaking") : tr("writingSpeaking.startRecord")}
      </button>
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        {phase === "prep" ? tr("writingSpeaking.prepHint") : fill(tr("writingSpeaking.recordHint"), { n: MAX_SECONDS[q.part] })}
      </p>
    </>
  );
}

export function SpeakingRecorder({ session, hintLine, locale }: { session: SpeakingSession; hintLine: string; locale: Locale }) {
  const { phase, q, recorder, skip } = session;
  return (
    <section aria-label="Recorder" className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-5 sm:p-8">
      <div className="flex w-full items-center justify-between text-sm">
        <span className="text-muted-foreground">Part {q.part}</span>
        <span
          className={cn("inline-flex items-center gap-1.5 font-semibold tabular-nums", phase === "rec" && "text-destructive")}
          role="timer"
        >
          <RecorderTimer session={session} locale={locale} />
        </span>
      </div>
      <div className="flex h-16 w-full items-center justify-center gap-1" aria-hidden>
        {levelBars(recorder.recording ? recorder.level : 0).map((h, i) => (
          <i
            key={i}
            className={cn("w-1.5 rounded-full transition-[height] duration-100", recorder.recording ? "bg-primary" : "bg-muted")}
            style={{ height: `${Math.round(h * 64)}px` }}
          />
        ))}
      </div>
      <RecorderActions session={session} locale={locale} />
      <p className="w-full rounded-xl bg-muted px-3 py-2 text-center text-sm text-muted-foreground">{hintLine}</p>
      {(phase === "ready" || phase === "prep") && (
        <button type="button" className="text-sm text-muted-foreground underline-offset-2 hover:underline" onClick={() => void skip()}>
          {t(locale, "writingSpeaking.skipQ")}
        </button>
      )}
    </section>
  );
}
