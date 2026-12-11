"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, Play, User } from "lucide-react";
import type { ExamPlan } from "@exam-prep/core";
import { WsHeader, card, outlineBtn, primaryBtn } from "@/features/writing-speaking";
import { ConfirmDialog } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { useExamRoom } from "../model/use-exam-room";
import { ExamRecorder } from "./exam-recorder";
import { ExamResult } from "./exam-result";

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
  const room = useExamRoom(plan, exitHref);
  const [leave, setLeave] = useState(false);
  const { qs, i, q, graded, summary, loadFail, recorder, speak } = room;
  const { mic } = recorder;

  const header = (
    <WsHeader
      exit={{
        label: tr(roadNode ? "road.exit" : "writingSpeaking.list"),
        onClick: () => (summary || !graded.length ? router.push(exitHref) : setLeave(true)),
      }}
      title={tr("writingSpeaking.exam.title")}
    >
      <span className="text-sm text-muted-foreground">
        {plan.mode === "quick" ? tr("writingSpeaking.exam.quick") : tr("writingSpeaking.exam.full")}
      </span>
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
              <p>{tr("writingSpeaking.noMic")}</p>
            ) : (
              <>
                <h1 className="text-xl font-semibold">
                  {tr(mic === "denied" ? "writingSpeaking.micDeniedTitle" : "writingSpeaking.micAskTitle")}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {tr(mic === "denied" ? "writingSpeaking.micDeniedBody" : "writingSpeaking.micAskBody")}
                </p>
                <button type="button" className={primaryBtn} onClick={() => void recorder.ensureStream()}>
                  {tr(mic === "denied" ? "writingSpeaking.retry" : "writingSpeaking.micAllow")}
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
          {tr("writingSpeaking.exam.loadFail")}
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

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <nav aria-label={tr("writingSpeaking.exam.title")} className="flex items-center gap-3 border-b px-4 py-2 sm:px-6">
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
        <span className="text-xs text-muted-foreground">{fill(tr("writingSpeaking.exam.qOf"), { a: i + 1, b: qs.length })}</span>
      </nav>
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-2 lg:gap-8">
        <section aria-label={tr("writingSpeaking.exam.examiner")} className="min-w-0 space-y-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted">
              <User className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{fill(tr("writingSpeaking.exam.examiner"), { p: q.part })}</p>
              <p className="text-xl font-semibold leading-snug [overflow-wrap:anywhere] sm:text-2xl">{q.text}</p>
            </div>
          </div>
          {q.cue && (
            <div className={card}>
              <p className="text-sm text-muted-foreground">{tr("writingSpeaking.youShouldSay")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {q.cue.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" className={outlineBtn} onClick={() => speak(q.text)}>
            <Play className="size-4" aria-hidden />
            {tr("writingSpeaking.exam.replay")}
          </button>
        </section>
        <ExamRecorder room={room} exitHref={exitHref} locale={locale} />
      </div>
      <ConfirmDialog
        open={leave}
        onOpenChange={setLeave}
        title={tr("writingSpeaking.exam.leaveTitle")}
        heading={tr("writingSpeaking.exam.leaveBody")}
        closeLabel={tr("writingSpeaking.close")}
        cancelLabel={tr("writingSpeaking.stay")}
        confirmLabel={tr("writingSpeaking.leave")}
        onConfirm={() => {
          recorder.stop();
          window.speechSynthesis?.cancel();
          router.push(exitHref);
        }}
      />
    </div>
  );
}
