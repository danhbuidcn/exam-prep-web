"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Award, ChevronLeft, ChevronRight, RotateCcw, SlidersHorizontal } from "lucide-react";
import { autoStopSeconds } from "@exam-prep/core/src/modules/shadowing/domain/score";
import { Button, Switch, TakeHeader } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { mmss } from "@/features/shadowing";
import type { Lesson } from "../model/player-types";
import { useShadowPlayback } from "../model/use-shadow-playback";
import { useShadowRecording } from "../model/use-shadow-recording";
import { PlayerControls } from "./player-controls";
import { PlayerOptions } from "./player-options";
import { ShadowLines } from "./shadow-lines";
import { WordDialog } from "./word-dialog";

export function ShadowingPlayer({ lesson, locale, backHref }: { lesson: Lesson; locale: Locale; backHref: string }) {
  const tr = (key: string) => t(locale, key);
  const isTopic = lesson.id.startsWith("dt-");
  const base = "/ielts/shadowing";
  const lines = lesson.lines;
  const total = lines.length;
  const playback = useShadowPlayback(lines);
  const recording = useShadowRecording(lesson, playback, locale);
  const { opts, setOptions, at, playing, waitNote, ended, note, durations, halt, playFrom } = playback;
  const { recorder, scoring, record } = recording;
  const [mode, setMode] = useState<"listen" | "rec">("listen");
  const [showTr, setShowTr] = useState(false);
  const [optsOpen, setOptsOpen] = useState(false);
  const [lookup, setLookup] = useState<string | null>(null);

  const switchMode = (m: "listen" | "rec") => {
    halt();
    if (recorder.recording) recorder.stop();
    setMode(m);
  };

  const speed = `${opts.speed}×`;
  const done = Math.round(((at + (ended ? 1 : 0)) / Math.max(1, total)) * 100);
  const autoStop = autoStopSeconds((durations.current[at] ?? lines[at]?.seconds ?? 3) / Math.min(1, opts.speed));
  const hint = recorder.recording
    ? fill(tr("shadowing.hintRecording"), { n: autoStop })
    : scoring
      ? tr("shadowing.scoring")
      : mode === "rec"
        ? tr("shadowing.hintRec")
        : playing
          ? tr("shadowing.hintPlaying")
          : waitNote === "hand"
            ? tr("shadowing.hintWaitHand")
            : typeof waitNote === "number"
              ? fill(tr("shadowing.hintWaitSec"), { n: waitNote })
              : tr("shadowing.hintPlay");
  const hasTranslation = lines.some((l) => l.vi);

  if (!total) return <p className="p-8 text-center text-muted-foreground">{tr("shadowing.notFound")}</p>;

  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={{ label: tr(isTopic ? "topics.title" : "shadowing.library"), href: backHref }}
        title={lesson.title}
        titleClassName="min-w-0 flex-1 truncate"
        below={
          <div className="flex items-center gap-3 px-3 pb-2 sm:px-6">
            <span className="text-xs font-semibold tabular-nums text-muted-foreground">
              {mmss((lesson.seconds * done) / 100)} / {mmss(lesson.seconds)}
            </span>
            <div
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={done}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={fill(tr("shadowing.sentenceOf"), { n: at + 1, total })}
            >
              <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${done}%` }} />
            </div>
          </div>
        }
      >
        <button
          type="button"
          onClick={() => setOptsOpen(true)}
          aria-label={tr("shadowing.options")}
          className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted"
        >
          <SlidersHorizontal className="size-5" aria-hidden />
        </button>
      </TakeHeader>

      <main className="mx-auto w-full max-w-3xl flex-1 px-3 pb-48 pt-4 sm:px-6">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <b className="tabular-nums">{fill(tr("shadowing.sentenceOf"), { n: at + 1, total })}</b>
          <button
            type="button"
            onClick={() => setOptsOpen(true)}
            aria-label={fill(tr("shadowing.optionsSummary"), { speed, rep: opts.rep })}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-sm font-medium max-md:min-h-11"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            {speed} · ×{opts.rep}
          </button>
          <label className="ml-auto inline-flex items-center gap-2 text-sm font-medium">
            {tr("shadowing.translation")}
            <Switch checked={showTr} onCheckedChange={setShowTr} disabled={!hasTranslation} aria-label={tr("shadowing.translation")} />
          </label>
        </div>
        {note && (
          <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            <span className="flex-1">{tr(`shadowing.${note}`)}</span>
            {note === "noSpeech" && (
              <Button variant="outline" size="sm" onClick={record}>
                {tr("shadowing.retry")}
              </Button>
            )}
          </div>
        )}
        {showTr && !hasTranslation && <p className="mb-3 text-sm text-muted-foreground">{tr("shadowing.noTranslation")}</p>}

        <ShadowLines
          lines={lines}
          playback={playback}
          recording={recording}
          mode={mode}
          setMode={setMode}
          showTr={showTr}
          setLookup={setLookup}
          locale={locale}
        />

        {ended && (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-3xl border bg-card p-6 text-center">
            <Award className="size-8 text-primary-text" aria-hidden />
            <h2 className="text-lg font-semibold">{tr("shadowing.endTitle")}</h2>
            <p className="text-sm text-muted-foreground">{fill(tr("shadowing.endBody"), { n: total })}</p>
            <Button onClick={() => playFrom(0)}>
              <RotateCcw className="size-4" aria-hidden />
              {tr("shadowing.again")}
            </Button>
          </div>
        )}
        <div className="mt-6 flex justify-between gap-2">
          {isTopic ? null : lesson.prev ? (
            <Button variant="outline" nativeButton={false} render={<Link href={`${base}/${lesson.prev}`} />}>
              <ChevronLeft className="size-4" aria-hidden />
              {tr("shadowing.prevLesson")}
            </Button>
          ) : (
            <span />
          )}
          {!isTopic && lesson.next && (
            <Button variant="outline" nativeButton={false} render={<Link href={`${base}/${lesson.next}`} />}>
              {tr("shadowing.nextLesson")}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </main>

      <PlayerControls
        playback={playback}
        recording={recording}
        mode={mode}
        setMode={setMode}
        switchMode={switchMode}
        hint={hint}
        total={total}
        locale={locale}
      />

      <PlayerOptions open={optsOpen} onOpenChange={setOptsOpen} opts={opts} setOptions={setOptions} locale={locale} />

      <WordDialog word={lookup} onClose={() => setLookup(null)} lesson={lesson} sentence={lines[at]?.text ?? ""} locale={locale} />
    </div>
  );
}
