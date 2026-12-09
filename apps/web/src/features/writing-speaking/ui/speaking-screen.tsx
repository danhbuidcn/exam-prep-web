"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, History, Lightbulb, Mic, Play, Square, User } from "lucide-react";
import { toast } from "sonner";
import { s4Action, s4Upload } from "@/shared/api";
import { Button } from "@/shared/ui";
import { ConfirmDialog, DialogActions, EditDialog } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { SpeakingTaking } from "../model/writing-speaking-types";
import { levelBars, useRecorder, type Recording } from "@/shared/lib";
import { HeaderTabs, WsHeader, outlineBtn, primaryBtn } from "./writing-speaking-header";
import { withRoadNode } from "@/entities/learning-road";

const MAX: Record<number, number> = { 1: 30, 2: 120, 3: 60 };
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
type Phase = "ready" | "prep" | "rec" | "done" | "uploading" | "silent" | "uploadErr";

export type ImpromptuOptions = { prepSeconds: number; showHints: boolean; settingsSlot?: React.ReactNode };

export function SpeakingScreen({
  data,
  locale,
  exitHref,
  impromptu,
  roadNode = null,
}: {
  data: SpeakingTaking;
  locale: Locale;
  exitHref: string;
  impromptu?: ImpromptuOptions;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const attemptId = data.attempt.id;
  const qs = data.questions;
  const answered = useMemo(() => new Set(data.answers.map((a) => a.index)), [data.answers]);
  const [done, setDone] = useState<Set<number>>(answered);
  const [index, setIndex] = useState(() => qs.find((q) => !answered.has(q.index))?.index ?? qs.length - 1);
  const q = qs[index];
  const prepTotal = impromptu ? impromptu.prepSeconds : 60;
  const [phase, setPhase] = useState<Phase>(q.part === 2 && prepTotal > 0 ? "prep" : "ready");
  const [prepLeft, setPrepLeft] = useState(prepTotal);
  const [last, setLast] = useState<Recording | null>(null);
  const [dialog, setDialog] = useState<null | "leave">(null);
  const [ttsError, setTtsError] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [hints, setHints] = useState(Boolean(impromptu?.showHints));
  const [notes, setNotes] = useState("");
  const [opener, setOpener] = useState(false);
  const { mic, ensureStream, start, stop, recording, seconds, level } = useRecorder();
  const finished = useRef(false);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return setTtsError(true);
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      u.rate = 0.95;
      u.onerror = (e) => {
        if (e.error !== "interrupted" && e.error !== "canceled") setTtsError(true);
      };
      window.speechSynthesis.speak(u);
    } catch {
      setTtsError(true);
    }
  }, []);
  useEffect(() => {
    if (mic === "granted" && !impromptu) speak(q.cue ? q.cue.title : q.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, mic]);

  useEffect(() => {
    if (phase !== "prep") return;
    const id = setInterval(() => setPrepLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const finish = useCallback(async () => {
    if (finished.current) return;
    finished.current = true;
    setFinishing(true);
    try {
      const res = await s4Action<{ xp: number }>("POST", `/ielts/speaking/attempts/${attemptId}/finish`);
      if (res.xp) toast.success(fill(tr("s4.xpGained"), { n: res.xp }));
      router.push(withRoadNode(`/ielts/feedback/speaking/${attemptId}`, roadNode));
    } catch {
      finished.current = false;
      setFinishing(false);
      toast.error(tr("s4.submitFailed"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, router, roadNode]);

  const goNext = useCallback(
    (doneNow: Set<number>) => {
      const next = qs.find((x) => x.index > index && !doneNow.has(x.index)) ?? qs.find((x) => !doneNow.has(x.index));
      setLast(null);
      if (!next) return void finish();
      setIndex(next.index);
      setPrepLeft(prepTotal);
      setPhase(next.part === 2 && prepTotal > 0 ? "prep" : "ready");
    },
    [qs, index, finish, prepTotal],
  );

  const upload = useCallback(
    async (r: Recording) => {
      setPhase("uploading");
      const form = new FormData();
      form.append("index", String(q.index));
      form.append("durationMs", String(r.durationMs));
      form.append("silent", r.silent ? "true" : "false");
      if (!r.silent) form.append("audio", new File([r.blob], `${q.index}.webm`, { type: r.mimeType }));
      try {
        await s4Upload(`/ielts/speaking/attempts/${attemptId}/answers`, form);
        const next = new Set(done).add(q.index);
        setDone(next);
        goNext(next);
      } catch {
        setPhase("uploadErr");
      }
    },
    [attemptId, done, goNext, q.index],
  );

  const record = async () => {
    window.speechSynthesis?.cancel();
    setPhase("rec");
    const r = await start(MAX[q.part]);
    if (!r) return setPhase("ready");
    setLast(r);
    if (r.silent) return setPhase("silent");
    if (q.part === 2) return setPhase("done");
    void upload(r);
  };

  const skip = async () => {
    try {
      await s4Action("POST", `/ielts/speaking/attempts/${attemptId}/skip`, { index: q.index });
    } catch {
      return toast.error(tr("s4.submitFailed"));
    }
    const next = new Set(done).add(q.index);
    setDone(next);
    goNext(next);
  };

  const parts = data.attempt.parts;
  const inPart = qs.filter((x) => x.part === q.part);
  const pos = inPart.indexOf(q) + 1;
  const partDone = (p: number) => qs.filter((x) => x.part === p).every((x) => done.has(x.index));
  const toolkit = data.toolkit;

  if (mic === "prompt" || mic === "denied" || mic === "unsupported") {
    return (
      <div className="min-h-screen">
        <WsHeader
          exit={{ label: roadNode ? tr("road.exit") : tr("s4.list"), href: exitHref, wide: Boolean(roadNode) }}
          title={impromptu ? tr("s4.impTitle") : tr("s4.speak")}
        />
        <div className="mx-auto mt-10 max-w-md px-4">
          <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-text">
              <Mic className="size-8" aria-hidden />
            </span>
            {mic === "unsupported" ? (
              <p>{tr("s4.noMic")}</p>
            ) : mic === "denied" ? (
              <>
                <h1 className="text-xl font-semibold">{tr("s4.micDeniedTitle")}</h1>
                <p className="text-sm text-muted-foreground">{tr("s4.micDeniedBody")}</p>
                <ol className="list-decimal space-y-1 pl-5 text-left text-sm">
                  <li>{tr("s4.micStep1")}</li>
                  <li>{tr("s4.micStep2")}</li>
                  <li>{tr("s4.micStep3")}</li>
                </ol>
                <button type="button" className={primaryBtn} onClick={() => void ensureStream()}>
                  {tr("s4.retry")}
                </button>
              </>
            ) : (
              <>
                <h1 className="text-xl font-semibold">{tr("s4.micAskTitle")}</h1>
                <p className="text-sm text-muted-foreground">{tr("s4.micAskBody")}</p>
                <button type="button" className={primaryBtn} onClick={() => void ensureStream()}>
                  {tr("s4.micAllow")}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const header = (
    <WsHeader
      exit={{ label: roadNode ? tr("road.exit") : tr("s4.list"), onClick: () => setDialog("leave"), wide: Boolean(roadNode) }}
      title={impromptu ? tr("s4.impTitle") : tr("s4.speak")}
      below={
        q.part !== 2 ? (
          <nav aria-label={tr("s4.qOf")} className="flex items-center gap-3 border-t px-3 py-2 sm:px-6">
            <span className="text-sm font-medium tabular-nums">{fill(tr("s4.qOf"), { a: pos, b: inPart.length })}</span>
            <span className="flex gap-1">
              {inPart.map((x, k) => (
                <span
                  key={x.index}
                  aria-current={x === q ? "step" : undefined}
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-xs font-medium",
                    x === q
                      ? "bg-primary text-primary-foreground"
                      : done.has(x.index)
                        ? "bg-primary/15 text-primary-text"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {k + 1}
                </span>
              ))}
            </span>
          </nav>
        ) : null
      }
    >
      {impromptu ? (
        <>
          <Link
            href="/ielts/impromptu/history"
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-muted"
          >
            <History className="size-4" aria-hidden />
            <span className="hidden sm:inline">{tr("s4.history")}</span>
          </Link>
          {impromptu.settingsSlot}
        </>
      ) : (
        <>
          <span className="hidden sm:block">
            <HeaderTabs
              label="Part"
              items={[1, 2, 3].map((p) => ({
                key: String(p),
                active: p === q.part,
                disabled: !parts.includes(p),
                label: (
                  <>
                    Part {p}
                    {parts.includes(p) && partDone(p) && <Check className="size-3.5" aria-hidden />}
                  </>
                ),
              }))}
            />
          </span>
          <Button size="form" className="h-11 rounded-full px-4 font-bold" disabled={finishing || recording} onClick={() => void finish()}>
            {tr("s4.finish")}
          </Button>
        </>
      )}
    </WsHeader>
  );

  const hintLine = tr(q.part === 1 ? "s4.hint1" : q.part === 2 ? "s4.hint2" : "s4.hint3");
  const frameKey = q.part === 1 ? "s4.frameARE" : q.part === 2 ? "s4.framePPF" : "s4.framePEEL";

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-2 lg:gap-8">
        <section aria-label={tr("s4.examiner")} className="space-y-4">
          {!impromptu && q.intro && (
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted">
                <User className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{tr("s4.examiner")}</p>
                <p className="text-[15px]">{q.intro}</p>
              </div>
            </div>
          )}
          {impromptu && (
            <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">
              Part {q.part}
              {data.category ? ` · ${tr(`s4.cat.${data.category}`)}` : ""}
            </span>
          )}
          {ttsError && !impromptu && (
            <p role="alert" className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">
              {tr("s4.ttsErr")}
            </p>
          )}
          {q.cue ? (
            <div className="rounded-2xl border bg-card p-4 sm:p-5">
              <p className="text-lg font-semibold">{q.cue.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{tr("s4.youShouldSay")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {q.cue.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              {q.topic && !impromptu && <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">{q.topic}</span>}
              <p className="text-xl font-semibold leading-snug sm:text-2xl">{q.text}</p>
            </>
          )}
          {!impromptu && (
            <button type="button" className={outlineBtn} onClick={() => speak(q.cue ? q.cue.title : q.text)}>
              <Play className="size-4" aria-hidden />
              {tr("s4.listen")}
            </button>
          )}
          {impromptu && toolkit && (
            <div className="space-y-3">
              <button
                type="button"
                aria-expanded={hints}
                onClick={() => setHints((h) => !h)}
                className={cn(outlineBtn, hints && "border-primary text-primary-text")}
              >
                <Lightbulb className="size-4" aria-hidden />
                {tr("s4.hint")}
              </button>
              {hints && (
                <div className="space-y-3 rounded-2xl border bg-card p-4">
                  <p className="text-sm text-muted-foreground">{hintLine}</p>
                  <p className="text-sm font-medium">{tr(frameKey)}</p>
                  {!!toolkit.phrases?.length && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{tr("s4.phrases")}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {toolkit.phrases.map((p) => (
                          <span key={p} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {!!toolkit.try_phrases?.length && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">{tr("s4.tryUse")}</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {toolkit.try_phrases.slice(0, 3).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setNotes((n) => `${n}${n && !n.endsWith(" ") ? " " : ""}${p} `)}
                            className="rounded-full border border-primary/40 px-2.5 py-1 text-xs text-primary-text hover:bg-primary/10"
                          >
                            + {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <label className="block text-xs font-medium text-muted-foreground">
                    {tr("s4.notes")}
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={tr("s4.notesPh")}
                      rows={3}
                      className="mt-1 w-full rounded-xl border bg-background p-2 text-sm text-foreground"
                    />
                  </label>
                  {q.part === 1 && !!toolkit.openers?.length && (
                    <div>
                      <button
                        type="button"
                        className="text-sm font-medium text-primary-text underline-offset-2 hover:underline"
                        onClick={() => setOpener((o) => !o)}
                      >
                        {tr("s4.opener")}
                      </button>
                      {opener && (
                        <div className="mt-2 space-y-1 rounded-xl bg-muted p-3 text-sm">
                          {toolkit.openers.map((o) => (
                            <p key={o} className="italic">
                              “{o}”
                            </p>
                          ))}
                          <p className="text-xs text-muted-foreground">{tr("s4.openerNote")}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        <section aria-label="Recorder" className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-5 sm:p-8">
          <div className="flex w-full items-center justify-between text-sm">
            <span className="text-muted-foreground">Part {q.part}</span>
            <span
              className={cn("inline-flex items-center gap-1.5 font-semibold tabular-nums", phase === "rec" && "text-destructive")}
              role="timer"
            >
              {phase === "prep" ? (
                fill(tr("s4.prepare"), { t: mmss(prepLeft) })
              ) : phase === "done" && last ? (
                fill(tr("s4.recorded"), { t: mmss(Math.round(last.durationMs / 1000)) })
              ) : (
                <>
                  {phase === "rec" && <Mic className="size-4" aria-hidden />}
                  {mmss(seconds)} / {mmss(MAX[q.part])}
                </>
              )}
            </span>
          </div>
          <div className="flex h-16 w-full items-center justify-center gap-1" aria-hidden>
            {levelBars(recording ? level : 0).map((h, i) => (
              <i
                key={i}
                className={cn("w-1.5 rounded-full transition-[height] duration-100", recording ? "bg-primary" : "bg-muted")}
                style={{ height: `${Math.round(h * 64)}px` }}
              />
            ))}
          </div>
          {phase === "rec" ? (
            <button
              type="button"
              onClick={stop}
              className={cn(primaryBtn, "h-14 min-w-44 bg-destructive text-white hover:bg-destructive/85")}
            >
              <Square className="size-4 fill-current" aria-hidden />
              {tr("s4.stop")}
            </button>
          ) : phase === "done" ? (
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" className={outlineBtn} onClick={() => void record()}>
                {tr("s4.recordAgain")}
              </button>
              <button type="button" className={primaryBtn} onClick={() => last && void upload(last)}>
                {qs.every((x) => x === q || done.has(x.index)) ? tr("s4.submit") : tr("s4.nextPart")}
              </button>
            </div>
          ) : phase === "uploading" ? (
            <p className="text-sm text-muted-foreground" role="status">
              {finishing ? tr("s4.finishing") : tr("s4.uploading")}
            </p>
          ) : phase === "uploadErr" ? (
            <div role="alert" className="flex flex-col items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {tr("s4.uploadErr")}
              <button type="button" className={outlineBtn} onClick={() => last && void upload(last)}>
                {tr("s4.retryUpload")}
              </button>
            </div>
          ) : (
            <>
              <button type="button" onClick={() => void record()} disabled={finishing} className={cn(primaryBtn, "h-14 min-w-44")}>
                <Mic className="size-5" aria-hidden />
                {q.part === 2 ? tr("s4.startSpeaking") : tr("s4.startRecord")}
              </button>
              <p className="max-w-sm text-center text-xs text-muted-foreground">
                {phase === "prep" ? tr("s4.prepHint") : fill(tr("s4.recordHint"), { n: MAX[q.part] })}
              </p>
            </>
          )}
          <p className="w-full rounded-xl bg-muted px-3 py-2 text-center text-sm text-muted-foreground">{hintLine}</p>
          {(phase === "ready" || phase === "prep") && (
            <button type="button" className="text-sm text-muted-foreground underline-offset-2 hover:underline" onClick={() => void skip()}>
              {tr("s4.skipQ")}
            </button>
          )}
        </section>
      </div>

      <EditDialog
        open={phase === "silent"}
        onOpenChange={(o) => !o && setPhase("ready")}
        title={tr("s4.silentTitle")}
        closeLabel={tr("s4.close")}
      >
        <p className="font-semibold">{tr("s4.silentBody")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{tr("s4.silentHint")}</p>
        <DialogActions>
          <Button
            type="button"
            variant="card"
            size="form"
            onClick={() => {
              setPhase("ready");
              void skip();
            }}
          >
            {tr("s4.skipQ")}
          </Button>
          <Button type="button" size="form" className="font-bold" onClick={() => void record()}>
            {tr("s4.recordAgain")}
          </Button>
        </DialogActions>
      </EditDialog>
      <ConfirmDialog
        open={dialog === "leave"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={tr("s4.leaveTitle")}
        heading={tr("s4.leaveBody")}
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
