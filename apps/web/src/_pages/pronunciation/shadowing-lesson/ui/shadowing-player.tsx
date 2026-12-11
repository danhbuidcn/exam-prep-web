"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Award,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Mic,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
} from "lucide-react";
import type { ShadowLessonDetail } from "@exam-prep/core";
import { autoStopSeconds, shadowLabel, type ShadowScore } from "@exam-prep/core/src/modules/shadowing/domain/score";
import { learningApiAction } from "@/shared/api";
import { writingSpeakingUpload } from "@/shared/api";
import { scoreShadowAction } from "@/shared/api";
import { TakeHeader } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui";
import { Segmented } from "@/shared/ui";
import { Switch } from "@/shared/ui";
import { useRecorder } from "@/shared/lib";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { mmss, useLocalState } from "@/features/shadowing";

type Lesson = ShadowLessonDetail & { prev: string | null; next: string | null };
type Wait = "off" | "hand" | "3" | "5" | "10" | "15";
type Options = { speed: number; rep: number; wait: Wait };
type Result = ShadowScore & { xp: number };
type Note = "silent" | "noSpeech" | "micDenied" | "micUnsupported" | "audioFailed" | null;
type LibraryWord = { id: string; lemma: string; pos: string; ipaUs: string | null; meaningVi: string | null; exampleEn: string | null };

const DEFAULT_OPTIONS: Options = { speed: 1, rep: 1, wait: "off" };
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
const REPEATS = [1, 2, 3, 5, 10];
const WAITS: Wait[] = ["off", "hand", "3", "5", "10", "15"];

const bare = (w: string) =>
  w
    .toLowerCase()
    .replace(/[^a-z'-]/g, "")
    .replace(/^'+|'+$/g, "");

export function ShadowingPlayer({ lesson, locale, backHref }: { lesson: Lesson; locale: Locale; backHref: string }) {
  const tr = (key: string) => t(locale, key);
  const lines = lesson.lines;
  const total = lines.length;
  const [stored, setOptions] = useLocalState<Options>("shadowing:options", DEFAULT_OPTIONS);
  const opts = { ...DEFAULT_OPTIONS, ...stored };
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState<"listen" | "rec">("listen");
  const [playing, setPlaying] = useState(false);
  const [word, setWord] = useState(-1);
  const [waitNote, setWaitNote] = useState<"hand" | number | null>(null);
  const [showTr, setShowTr] = useState(false);
  const [optsOpen, setOptsOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const [results, setResults] = useState<Record<number, Result>>({});
  const [lookup, setLookup] = useState<string | null>(null);
  const recorder = useRecorder();

  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = useRef<number | null>(null);
  const loadedUrl = useRef<string | null>(null);
  const durations = useRef<Record<number, number>>({});
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const halt = useCallback(() => {
    run.current += 1;
    if (timer.current) clearTimeout(timer.current);
    if (tick.current) cancelAnimationFrame(tick.current);
    audio.current?.pause();
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setPlaying(false);
    setWord(-1);
    setWaitNote(null);
  }, []);

  useEffect(() => halt, [halt]);

  useEffect(() => {
    lineRefs.current[at]?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [at]);

  const playOnce = useCallback(
    (i: number, token: number): Promise<boolean> =>
      new Promise((resolve) => {
        const line = lines[i];
        const words = line.text.split(/\s+/).filter(Boolean).length;
        const rate = optsRef.current.speed;
        if (line.audioUrl) {
          if (!audio.current) audio.current = new Audio();
          const el = audio.current;
          const clip = line.start !== undefined && line.end !== undefined ? { start: line.start, end: line.end } : null;
          if (loadedUrl.current !== line.audioUrl) {
            el.src = line.audioUrl;
            loadedUrl.current = line.audioUrl;
          }
          el.currentTime = clip?.start ?? 0;
          el.playbackRate = rate;
          const follow = () => {
            if (run.current !== token) return;
            if (clip && el.currentTime >= clip.end) {
              el.pause();
              return resolve(true);
            }
            const length = clip ? clip.end - clip.start : el.duration;
            if (length) setWord(Math.min(words - 1, Math.floor(((el.currentTime - (clip?.start ?? 0)) / length) * words)));
            tick.current = requestAnimationFrame(follow);
          };
          el.onloadedmetadata = () => {
            if (!clip && el.duration && Number.isFinite(el.duration)) durations.current[i] = el.duration;
          };
          el.onended = () => resolve(run.current === token);
          el.onerror = () => resolve(false);
          el.play()
            .then(() => (tick.current = requestAnimationFrame(follow)))
            .catch(() => resolve(false));
          return;
        }
        if (typeof window === "undefined" || !window.speechSynthesis) return resolve(false);
        const u = new SpeechSynthesisUtterance(line.text);
        u.lang = "en-GB";
        u.rate = rate;
        u.onboundary = (e) => {
          if (run.current === token) setWord(line.text.slice(0, e.charIndex).split(/\s+/).filter(Boolean).length);
        };
        u.onend = () => resolve(run.current === token);
        u.onerror = () => resolve(false);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }),
    [lines],
  );

  const playFrom = useCallback(
    async (i: number) => {
      halt();
      const token = run.current;
      setNote(null);
      setEnded(false);
      setAt(i);
      setPlaying(true);
      for (let k = 0; k < optsRef.current.rep; k++) {
        const ok = await playOnce(i, token);
        if (run.current !== token) return;
        if (!ok) {
          setPlaying(false);
          setNote("audioFailed");
          return;
        }
      }
      setPlaying(false);
      setWord(-1);
      const wait = optsRef.current.wait;
      if (wait === "hand") return setWaitNote("hand");
      const isLast = i >= total - 1;
      const advance = () => {
        if (run.current !== token) return;
        setWaitNote(null);
        if (isLast) setEnded(true);
        else void playFrom(i + 1);
      };
      if (wait === "off") {
        if (isLast) setEnded(true);
        return;
      }
      setWaitNote(Number(wait));
      timer.current = setTimeout(advance, Number(wait) * 1000);
    },
    [halt, playOnce, total],
  );

  const go = (i: number) => {
    halt();
    setNote(null);
    setEnded(false);
    setAt(Math.max(0, Math.min(total - 1, i)));
  };

  const record = async () => {
    if (recorder.recording) return recorder.stop();
    halt();
    setNote(null);
    if (recorder.mic === "unsupported") return setNote("micUnsupported");
    if (recorder.mic === "denied") return setNote("micDenied");
    const seconds = durations.current[at] ?? lines[at].seconds;
    const take = await recorder.start(autoStopSeconds(seconds / Math.min(1, opts.speed)));
    if (!take) return setNote("micDenied");
    if (take.silent) return setNote("silent");
    setScoring(true);
    try {
      const form = new FormData();
      form.set("audio", take.blob, "shadow.webm");
      form.set("durationMs", String(Math.round(take.durationMs)));
      const heard = await writingSpeakingUpload<{ status: "done"; text: string } | { status: "unavailable" }>(
        "/ielts/speaking/transcribe",
        form,
      );
      if (heard.status !== "done") return setNote("noSpeech");
      if (!heard.text.trim()) return setNote("silent");
      const result = await scoreShadowAction<Result>(lesson.id, at, heard.text);
      setResults((r) => ({ ...r, [at]: result }));
      if (result.xp) toast.success(fill(tr("s6.sh.xp"), { n: result.xp }));
    } catch {
      setNote("noSpeech");
    } finally {
      setScoring(false);
    }
  };

  const setMode2 = (m: "listen" | "rec") => {
    halt();
    if (recorder.recording) recorder.stop();
    setMode(m);
  };

  const speed = `${opts.speed}×`;
  const done = Math.round(((at + (ended ? 1 : 0)) / Math.max(1, total)) * 100);
  const autoStop = autoStopSeconds((durations.current[at] ?? lines[at]?.seconds ?? 3) / Math.min(1, opts.speed));
  const hint = recorder.recording
    ? fill(tr("s6.sh.hintRecording"), { n: autoStop })
    : scoring
      ? tr("s6.sh.scoring")
      : mode === "rec"
        ? tr("s6.sh.hintRec")
        : playing
          ? tr("s6.sh.hintPlaying")
          : waitNote === "hand"
            ? tr("s6.sh.hintWaitHand")
            : typeof waitNote === "number"
              ? fill(tr("s6.sh.hintWaitSec"), { n: waitNote })
              : tr("s6.sh.hintPlay");
  const hasTranslation = lines.some((l) => l.vi);

  if (!total) return <p className="p-8 text-center text-muted-foreground">{tr("s6.sh.notFound")}</p>;

  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={{ label: tr("s6.sh.library"), href: backHref }}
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
              aria-label={fill(tr("s6.sh.sentenceOf"), { n: at + 1, total })}
            >
              <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${done}%` }} />
            </div>
          </div>
        }
      >
        <button
          type="button"
          onClick={() => setOptsOpen(true)}
          aria-label={tr("s6.sh.options")}
          className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted"
        >
          <SlidersHorizontal className="size-5" aria-hidden />
        </button>
      </TakeHeader>

      <main className="mx-auto w-full max-w-3xl flex-1 px-3 pb-48 pt-4 sm:px-6">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <b className="tabular-nums">{fill(tr("s6.sh.sentenceOf"), { n: at + 1, total })}</b>
          <button
            type="button"
            onClick={() => setOptsOpen(true)}
            aria-label={fill(tr("s6.sh.optionsSummary"), { speed, rep: opts.rep })}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-sm font-medium max-md:min-h-11"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            {speed} · ×{opts.rep}
          </button>
          <label className="ml-auto inline-flex items-center gap-2 text-sm font-medium">
            {tr("s6.sh.translation")}
            <Switch checked={showTr} onCheckedChange={setShowTr} disabled={!hasTranslation} aria-label={tr("s6.sh.translation")} />
          </label>
        </div>
        {note && (
          <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            <span className="flex-1">{tr(`s6.sh.${note}`)}</span>
            {note === "noSpeech" && (
              <Button variant="outline" size="sm" onClick={record}>
                {tr("s6.sh.retry")}
              </Button>
            )}
          </div>
        )}
        {showTr && !hasTranslation && <p className="mb-3 text-sm text-muted-foreground">{tr("s6.sh.noTranslation")}</p>}

        <div className="space-y-1">
          {lines.map((line, i) => {
            const current = i === at;
            const result = results[i];
            const marks = current && result && !recorder.recording ? result.words : null;
            const label = result ? shadowLabel(result.pct) : null;
            return (
              <div
                key={i}
                ref={(el) => {
                  lineRefs.current[i] = el;
                }}
                aria-current={current ? "true" : undefined}
                onClick={() => {
                  if (!current || mode === "listen") {
                    setMode("listen");
                    void playFrom(i);
                  }
                }}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-2xl border-2 p-3 transition-colors",
                  current ? "border-primary/70 bg-card" : "border-transparent hover:bg-muted/60",
                  result && !current && "opacity-80",
                )}
              >
                <span
                  className={cn("w-5 shrink-0 pt-1 text-right text-sm tabular-nums text-muted-foreground", current && "text-primary-text")}
                >
                  {current ? <Volume2 className="ml-auto size-4" aria-hidden /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("leading-relaxed", current ? "text-xl font-semibold" : "text-[17px]")}>
                    {line.text
                      .split(/\s+/)
                      .filter(Boolean)
                      .map((w, k) => {
                        const mark = marks?.[k]?.mark;
                        return (
                          <span key={k}>
                            <button
                              type="button"
                              onClick={(e) => {
                                if (!current) return;
                                e.stopPropagation();
                                if (bare(w)) setLookup(bare(w));
                              }}
                              className={cn(
                                "rounded px-0.5",
                                current && word === k && "bg-hl-yellow text-foreground",
                                mark === "ok" && "bg-success/15 text-success",
                                mark === "bad" && "bg-destructive/15 text-destructive",
                                mark === "miss" && "text-muted-foreground line-through",
                              )}
                            >
                              {w}
                            </button>{" "}
                          </span>
                        );
                      })}
                  </p>
                  {showTr && line.vi && <p className="mt-1 text-sm text-muted-foreground">{line.vi}</p>}
                  {current && result && label && !recorder.recording && (
                    <div className="mt-2 space-y-1.5 border-t pt-2">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-sm font-semibold",
                            label === "good"
                              ? "bg-success/15 text-success"
                              : label === "fair"
                                ? "bg-warning/15 text-warning"
                                : "bg-destructive/15 text-destructive",
                          )}
                        >
                          {tr(`s6.sh.${label}`)} · {result.pct}%
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <i className="size-2.5 rounded-sm bg-success" />
                          {tr("s6.sh.legendOk")}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <i className="size-2.5 rounded-sm bg-destructive" />
                          {tr("s6.sh.legendBad")}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <i className="size-2.5 rounded-sm bg-muted-foreground" />
                          {tr("s6.sh.legendMiss")}
                        </span>
                      </div>
                      <p className="text-sm">
                        {tr("s6.sh.youSaid")} <b>{result.said}</b>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {ended && (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-3xl border bg-card p-6 text-center">
            <Award className="size-8 text-primary-text" aria-hidden />
            <h2 className="text-lg font-semibold">{tr("s6.sh.endTitle")}</h2>
            <p className="text-sm text-muted-foreground">{fill(tr("s6.sh.endBody"), { n: total })}</p>
            <Button onClick={() => playFrom(0)}>
              <RotateCcw className="size-4" aria-hidden />
              {tr("s6.sh.again")}
            </Button>
          </div>
        )}
        <div className="mt-6 flex justify-between gap-2">
          {lesson.prev ? (
            <Button variant="outline" nativeButton={false} render={<Link href={`/ielts/shadowing/${lesson.prev}`} />}>
              <ChevronLeft className="size-4" aria-hidden />
              {tr("s6.sh.prevLesson")}
            </Button>
          ) : (
            <span />
          )}
          {lesson.next && (
            <Button variant="outline" nativeButton={false} render={<Link href={`/ielts/shadowing/${lesson.next}`} />}>
              {tr("s6.sh.nextLesson")}
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-2">
          <Segmented
            label={tr("s6.sh.mode")}
            value={mode}
            options={[
              ["rec", tr("s6.sh.modeRec")],
              ["listen", tr("s6.sh.modeListen")],
            ]}
            onChange={setMode2}
          />
          <div className="flex items-center gap-3 sm:gap-5">
            <IconButton
              label={tr("s6.sh.replay")}
              onClick={() => {
                setMode("listen");
                void playFrom(at);
              }}
            >
              <Repeat className="size-5" aria-hidden />
            </IconButton>
            <IconButton label={tr("s6.sh.prev")} onClick={() => go(at - 1)} disabled={at === 0}>
              <ChevronLeft className="size-5" aria-hidden />
            </IconButton>
            {mode === "rec" ? (
              <button
                type="button"
                onClick={record}
                disabled={scoring}
                aria-label={tr(recorder.recording ? "s6.sh.stopRec" : "s6.sh.record")}
                className={cn(
                  "flex size-16 items-center justify-center rounded-full border-2 border-destructive text-destructive transition-colors disabled:opacity-60",
                  recorder.recording && "bg-destructive text-white",
                )}
              >
                {recorder.recording ? <span className="size-5 rounded-sm bg-white" /> : <Mic className="size-7" aria-hidden />}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (playing ? halt() : playFrom(at))}
                aria-label={tr(playing ? "s6.sh.pause" : "s6.sh.play")}
                className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                {playing ? <Pause className="size-7" aria-hidden /> : <Play className="size-7 translate-x-0.5" aria-hidden />}
              </button>
            )}
            <IconButton label={tr("s6.sh.next")} onClick={() => go(at + 1)} disabled={at >= total - 1}>
              <ChevronRight className="size-5" aria-hidden />
            </IconButton>
            <span className="size-11" aria-hidden />
          </div>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {hint}
          </p>
        </div>
      </div>

      <Dialog open={optsOpen} onOpenChange={setOptsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr("s6.sh.options")}</DialogTitle>
          </DialogHeader>
          <OptionRow
            label={tr("s6.sh.speed")}
            values={SPEEDS.map((v) => [String(v), `${v}×`])}
            value={String(opts.speed)}
            onChange={(v) => setOptions({ ...opts, speed: Number(v) })}
          />
          <OptionRow
            label={tr("s6.sh.repeat")}
            values={REPEATS.map((v) => [String(v), `×${v}`])}
            value={String(opts.rep)}
            onChange={(v) => setOptions({ ...opts, rep: Number(v) })}
          />
          <OptionRow
            label={tr("s6.sh.wait.label")}
            values={WAITS.map((v) => [v, v === "off" || v === "hand" ? tr(`s6.sh.wait.${v}`) : `${v}s`])}
            value={opts.wait}
            onChange={(v) => setOptions({ ...opts, wait: v as Wait })}
          />
          <p className="text-xs text-muted-foreground">{tr("s6.sh.optsLocal")}</p>
        </DialogContent>
      </Dialog>

      <WordDialog word={lookup} onClose={() => setLookup(null)} lesson={lesson} sentence={lines[at]?.text ?? ""} locale={locale} />
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function OptionRow({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: [string, string][];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {values.map(([v, text]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={cn(
              "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm font-medium max-md:min-h-11",
              value === v ? "border-primary bg-primary/10 text-primary-text" : "bg-card hover:border-primary/60",
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function WordDialog({
  word,
  onClose,
  lesson,
  sentence,
  locale,
}: {
  word: string | null;
  onClose: () => void;
  lesson: Lesson;
  sentence: string;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [entry, setEntry] = useState<LibraryWord | null | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!word) return;
    let live = true;
    setEntry(undefined);
    setSaved(false);
    learningApiAction<{ library: LibraryWord[] }>("GET", `/ielts/vocab/lookup?text=${encodeURIComponent(word)}`)
      .then((r) => live && setEntry(r.library[0] ?? null))
      .catch(() => live && setEntry(null));
    return () => {
      live = false;
    };
  }, [word]);
  const say = () => {
    try {
      const u = new SpeechSynthesisUtterance(entry?.lemma ?? word ?? "");
      u.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  };
  const save = async () => {
    if (!entry) return;
    try {
      await learningApiAction("POST", "/ielts/vocab/words", {
        kind: "word",
        contentRef: entry.id,
        source: "shadowing",
        sourceRef: lesson.id,
        sourceTitle: lesson.title,
        context: sentence,
      });
      setSaved(true);
      toast.success(tr("s6.sh.wordSaved"));
    } catch {
      toast.error(tr("s6.sh.saveFailed"));
    }
  };
  return (
    <Dialog open={word !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{tr("s6.sh.lookup")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <b className="text-2xl">{entry?.lemma ?? word}</b>
            <button
              type="button"
              onClick={say}
              aria-label={fill(tr("s6.sh.hearWord"), { w: entry?.lemma ?? word ?? "" })}
              className="flex size-11 items-center justify-center rounded-full hover:bg-muted"
            >
              <Volume2 className="size-5" aria-hidden />
            </button>
          </div>
          {entry === undefined && <p className="text-sm text-muted-foreground">{tr("s6.sh.lookupLoading")}</p>}
          {entry === null && <p className="text-sm text-muted-foreground">{tr("s6.sh.lookupNone")}</p>}
          {entry && (
            <>
              <p className="text-sm text-muted-foreground">
                {[entry.ipaUs && `/${entry.ipaUs.replace(/^\/|\/$/g, "")}/`, entry.pos].filter(Boolean).join(" · ")}
              </p>
              {entry.meaningVi && <p className="text-lg font-medium">{entry.meaningVi}</p>}
              {entry.exampleEn && <p className="text-sm text-muted-foreground">{entry.exampleEn}</p>}
              <Button className="w-full" variant={saved ? "outline" : "default"} onClick={save} disabled={saved}>
                {saved ? <Check className="size-4" aria-hidden /> : <Bookmark className="size-4" aria-hidden />}
                {tr(saved ? "s6.sh.wordSaved" : "s6.sh.saveWord")}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
