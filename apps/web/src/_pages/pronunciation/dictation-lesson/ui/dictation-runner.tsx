"use client";

import { RoadFinish } from "@/components/road/road-finish";
import { ROAD_HREF, withRoadNode } from "@/components/road/road-node";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { s3Action } from "@/shared/api";
import { Button } from "@/components/ui/button";
import { Picker } from "@/components/ui/picker";
import { ArrowLeft } from "lucide-react";
import { QuestionStrip } from "@/components/take/question-strip";
import { useAudioRate } from "@/components/take/audio";
import { TakeHeader } from "@/components/take/take-header";
import { TAKE_COLUMN, TAKE_STAGE } from "@/components/take/stage";
import { Segmented } from "@/components/ui/segmented";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { lessonTitle, type DictationMode } from "@/components/dictation/lesson-card";
import { ReplayPicker } from "./replay-picker";
import { usePlayerSettings, useSentencePlayer, type GapSetting, type ReplaySetting } from "../model/use-sentence-player";
import { KbdHint } from "@/components/ui/kbd-hint";

export type DictationLesson = {
  id: string;
  title: string;
  titleVi: string | null;
  sentences: {
    audioUrl: string | null;
    boxes: number;
    pieces: { lead: string; trail: string; word: number; length: number; shown: string | null }[];
  }[];
  attempt: { id: string; index: number; results: unknown[] } | null;
  nextId: string | null;
};
type CheckResult = {
  marks: boolean[];
  expected: string[];
  correct: number;
  total: number;
  firstScore: { xp: number } | null;
  text: string;
  vi: string;
};
type Summary = { accuracy: number | null; hints: number; xp: number; wrongWords: string[] };
const SPEEDS = ["0.5", "0.75", "1", "1.25", "1.5"];
const REPLAYS: ReplaySetting[] = ["0", "1", "2", "3", "inf"];
const GAPS: GapSetting[] = ["0.5", "1", "2", "3"];

export function DictationRunner({
  lesson,
  attempt,
  mode,
  locale,
  roadNode = null,
}: {
  lesson: DictationLesson;
  attempt: { id: string; index: number } | null;
  mode: DictationMode;
  locale: Locale;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const title = lessonTitle(lesson, locale);
  const total = lesson.sentences.length;
  const attemptId = useRef<string | null>(attempt?.id ?? null);
  const [index, setIndex] = useState(Math.min(Math.max(0, attempt?.index ?? 0), total - 1));
  const snapshots = useRef<Record<number, { values: string[]; graded: CheckResult | null; revealed: string | null }>>({});
  const [values, setValues] = useState<string[]>([]);
  const [graded, setGraded] = useState<CheckResult | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [savedWrong, setSavedWrong] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [rate, setRate] = useAudioRate();
  const speed = String(rate);
  const [settings, updateSettings] = usePlayerSettings();
  const [pending, run] = useTransition();
  const lastBox = useRef<number | null>(null);
  const boxRefs = useRef<(HTMLInputElement | null)[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);

  const sentence = lesson.sentences[index];
  const boxOf = useMemo(() => {
    const map = new Map<number, number>();
    for (const piece of sentence.pieces) if (piece.word >= 0 && piece.shown === null) map.set(piece.word, map.size);
    return map;
  }, [sentence]);
  const positions = useMemo(() => Array.from({ length: sentence.boxes }, (_, k) => k), [sentence.boxes]);
  const player = useSentencePlayer(sentence.audioUrl, rate, settings);
  const filled = positions.filter((_, k) => values[k]?.trim()).length;
  const isLast = index >= total - 1;

  const focusBox = (k: number) =>
    setTimeout(() => {
      const el = boxRefs.current[k];
      el?.focus();
      el?.setSelectionRange(el.value.length, el.value.length);
    }, 30);

  const savePosition = useCallback(async () => {
    if (attemptId.current) await s3Action("PUT", `/ielts/dictation/attempts/${attemptId.current}`, { index }).catch(() => undefined);
  }, [index]);
  const ensureAttempt = async () => {
    attemptId.current ??= (await s3Action<{ id: string }>("POST", `/ielts/dictation/${lesson.id}/attempts`, { mode })).id;
    return attemptId.current;
  };

  useEffect(() => {
    if (summary) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") void savePosition();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [savePosition, summary]);

  const checkRef = useRef<() => void>(() => undefined);
  useEffect(() => {
    if (summary) return;
    let ctrlAlone = false;
    const down = (e: KeyboardEvent) => {
      ctrlAlone = e.key === "Control" && !e.repeat ? true : e.key === "Control" ? ctrlAlone : false;
      if (e.altKey && e.code === "KeyK") {
        e.preventDefault();
        if (player.playing) player.stop();
        else void player.play();
      }
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        backRef.current();
      }
      if (e.key === "Enter" && !(e.target instanceof Element && e.target.closest("input, textarea, button, a, [role=dialog]")))
        checkRef.current();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "Control" && ctrlAlone) void player.play();
      ctrlAlone = false;
    };
    const reset = () => (ctrlAlone = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerdown", reset);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerdown", reset);
    };
  }, [player, summary]);

  const leave = (href: string) =>
    run(async () => {
      player.stop();
      if (!summary) await savePosition();
      router.push(href);
    });

  const check = () => {
    if (graded || pending) return;
    run(async () => {
      try {
        const res = await s3Action<CheckResult>("POST", `/ielts/dictation/attempts/${await ensureAttempt()}/check`, {
          index,
          answers: positions.map((_, k) => values[k]?.trim() ?? ""),
        });
        setGraded(res);
        setTimeout(() => nextRef.current?.focus(), 30);
      } catch {
        toast.error(tr("dictation.failed"));
      }
    });
  };

  checkRef.current = check;

  const fix = () => {
    if (!graded) return;
    setValues((cur) => positions.map((_, k) => (graded.marks[k] ? (cur[k] ?? "") : "")));
    setGraded(null);
    focusBox(Math.max(0, graded.marks.indexOf(false)));
  };

  const go = (to: number) => {
    player.stop();
    snapshots.current[index] = { values, graded, revealed };
    const saved = snapshots.current[to];
    setIndex(to);
    setValues(saved?.values ?? []);
    setGraded(saved?.graded ?? null);
    setRevealed(saved?.revealed ?? null);
    lastBox.current = null;
    if (!saved) focusBox(0);
  };
  const canBack = index > 0 && !summary && index - 1 in snapshots.current;
  const back = () => canBack && go(index - 1);
  const backRef = useRef(back);
  backRef.current = back;

  const next = () => {
    player.stop();
    if (isLast) {
      run(async () => {
        try {
          setSummary(await s3Action<Summary>("GET", `/ielts/dictation/attempts/${attemptId.current}/summary`));
        } catch {
          toast.error(tr("dictation.failed"));
        }
      });
      return;
    }
    go(index + 1);
  };

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!summary) void player.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const hint = () => {
    if (graded || pending) return;
    let k = lastBox.current;
    if (k === null || k >= positions.length) k = positions.findIndex((_, x) => !values[x]?.trim());
    if (k < 0) return void toast(tr("dictation.hintPickBox"));
    const box = k;
    run(async () => {
      try {
        const { letter } = await s3Action<{ letter: string }>("POST", `/ielts/dictation/attempts/${await ensureAttempt()}/hint`, {
          index,
          box,
        });
        setValues((cur) => {
          const copy = [...cur];
          copy[box] = letter;
          return copy;
        });
        focusBox(box);
      } catch {
        toast.error(tr("dictation.failed"));
      }
    });
  };

  const reveal = () => {
    if (revealed !== null) return setRevealed(null);
    run(async () => {
      try {
        const { text } = await s3Action<{ text: string }>("POST", `/ielts/dictation/attempts/${await ensureAttempt()}/reveal`, { index });
        setRevealed(text);
      } catch {
        toast.error(tr("dictation.failed"));
      }
    });
  };

  const redo = () => {
    attemptId.current = null;
    setSummary(null);
    setSavedWrong(false);
    snapshots.current = {};
    setIndex(0);
    setValues([]);
    setGraded(null);
    setRevealed(null);
    lastBox.current = null;
    focusBox(0);
  };

  const saveWrong = () =>
    run(async () => {
      if (!summary) return;
      const results = await Promise.allSettled(
        summary.wrongWords.map((text) =>
          s3Action("POST", "/ielts/vocab/words", { kind: "word", text, source: "dictation", sourceTitle: title }),
        ),
      );
      if (results.some((r) => r.status === "fulfilled")) {
        setSavedWrong(true);
        toast.success(tr("dictation.savedWrong"));
      } else toast.error(tr("dictation.failed"));
    });

  const onBoxKey = (k: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      if (k < positions.length - 1) focusBox(k + 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      check();
    }
  };

  const modeSwitch = (
    <Segmented
      full
      label={tr("dictation.mode")}
      value={mode}
      options={[
        ["full", tr("dictation.modeFull")],
        ["blanks", tr("dictation.modeBlanks")],
      ]}
      onChange={(m) => m !== mode && leave(withRoadNode(`/ielts/dictation/${lesson.id}?mode=${m}`, roadNode))}
    />
  );
  const header = (
    <TakeHeader
      exit={
        roadNode
          ? { label: tr("road.exit"), onClick: () => leave(ROAD_HREF) }
          : { label: tr("dictation.back"), onClick: () => leave("/ielts/dictation") }
      }
      title={title}
      below={
        <>
          <div className="border-t px-3 py-2 md:hidden">{modeSwitch}</div>
          <QuestionStrip
            label={fill(tr("dictation.counter"), { n: summary ? total : index + 1, total })}
            count={total}
            current={summary ? total - 1 : index}
            answered={(i) => summary !== null || i < index}
            onSelect={(i) => go(i)}
            canSelect={(i) => !summary && i in snapshots.current}
          />
        </>
      }
    >
      <span className="flex-1" />
      <button
        type="button"
        onClick={back}
        disabled={!canBack}
        aria-label={tr("step.back")}
        title="Alt+←"
        className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <ArrowLeft className="size-4" aria-hidden />
        <span className="hidden sm:inline">{tr("step.back")}</span>
      </button>
      <div className="hidden md:block md:[&_button]:whitespace-nowrap">{modeSwitch}</div>
    </TakeHeader>
  );

  if (summary) {
    const stats: [string, string][] = [
      [`${summary.accuracy === null ? 0 : Math.round(summary.accuracy)}%`, tr("dictation.accuracy")],
      [String(summary.hints), tr("dictation.hintsUsed")],
      [`+${summary.xp}`, tr("dictation.xp")],
    ];
    return (
      <div className="flex min-h-screen flex-col">
        {header}
        <main className={TAKE_STAGE}>
          <section className={cn(TAKE_COLUMN, "h-fit space-y-5 rounded-3xl border bg-card p-4 text-center sm:p-6")}>
            <h1 className="text-xl font-bold sm:text-2xl">{fill(tr("dictation.summary"), { title })}</h1>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {stats.map(([value, label]) => (
                <div key={label} className="rounded-xl bg-muted px-2 py-3">
                  <b className="block text-lg tabular-nums sm:text-2xl">{value}</b>
                  <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
                </div>
              ))}
            </div>
            {summary.wrongWords.length ? (
              <div className="space-y-2">
                <p className="font-semibold">{tr("dictation.wrongWords")}</p>
                <p className="break-words">{summary.wrongWords.join(", ")}</p>
                <Button variant="card" className="h-11 w-full" disabled={savedWrong || pending} onClick={saveWrong}>
                  {tr(savedWrong ? "dictation.savedWrong" : "dictation.saveWrong")}
                </Button>
              </div>
            ) : (
              <p>{tr("dictation.noWrong")}</p>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="card" size="form" disabled={pending} onClick={redo}>
                {tr("dictation.redo")}
              </Button>
              {lesson.nextId && !roadNode && (
                <Button
                  size="form"
                  className="font-bold"
                  nativeButton={false}
                  render={<Link href={`/ielts/dictation/${lesson.nextId}?mode=${mode}`} />}
                >
                  {tr("dictation.nextLesson")}
                </Button>
              )}
            </div>
            {roadNode && <RoadFinish node={roadNode} locale={locale} title={title} className="border-t pt-4" />}
          </section>
        </main>
      </div>
    );
  }

  const allOk = graded ? graded.marks.every(Boolean) : false;
  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <main className={TAKE_STAGE}>
        <section className={cn(TAKE_COLUMN, "h-fit space-y-4 rounded-3xl border bg-card p-4 sm:p-6")}>
          {player.error ? (
            <div role="alert" className="space-y-2 rounded-2xl border border-destructive/40 bg-destructive/8 p-4">
              <b className="block text-destructive">{tr("dictation.audioError")}</b>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="card" className="h-11" onClick={() => void player.play()}>
                  {tr("dictation.retry")}
                </Button>
                <Button variant="ghost" className="h-11 text-destructive" disabled={pending} onClick={reveal}>
                  {tr(revealed !== null ? "dictation.hideSentence" : "dictation.showSentence")}
                </Button>
              </div>
              {revealed !== null && <p lang="en">{revealed}</p>}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-3">
              <Button
                className="h-12 gap-2 px-5 text-base font-bold"
                onClick={() => (player.playing ? player.stop() : void player.play())}
                aria-label={tr(player.playing ? "dictation.pause" : "dictation.play")}
              >
                {player.playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
                {tr(player.playing ? "dictation.pause" : "dictation.play")}
              </Button>
              <Button variant="card" className="h-11 gap-1.5 px-3" onClick={() => void player.play()}>
                <RotateCcw className="size-4" aria-hidden />
                {tr("dictation.replay")}
              </Button>
              <ReplayPicker
                className="ml-auto w-36"
                replay={settings.replay}
                gap={settings.gap}
                replayOptions={REPLAYS.map((v) => [
                  v,
                  v === "0"
                    ? tr("dictation.replayOff")
                    : v === "inf"
                      ? tr("dictation.replayLoop")
                      : fill(tr("dictation.replayTimes"), { n: v }),
                ])}
                gapOptions={GAPS.map((v) => [v, fill(tr("dictation.gapSeconds"), { n: v })])}
                label={tr("dictation.autoReplay")}
                gapLabel={tr("dictation.gap")}
                closeLabel={tr("dictation.close")}
                onReplay={(replay) => updateSettings({ replay })}
                onGap={(gap) => updateSettings({ gap })}
              />
              <Picker
                className="w-24"
                label={tr("dictation.speed")}
                value={speed}
                options={SPEEDS.map((v) => [v, `${v}×`])}
                onChange={(v) => setRate(Number(v))}
              />
            </div>
          )}

          <div lang="en" className="flex flex-wrap items-start gap-x-2 gap-y-3 text-lg leading-10">
            {sentence.pieces.map((piece, i) => {
              const k = boxOf.get(piece.word) ?? -1;
              if (k < 0)
                return (
                  <span key={i}>
                    {piece.lead}
                    {piece.shown ?? ""}
                    {piece.trail}
                  </span>
                );
              const mark = graded ? graded.marks[k] : null;
              return (
                <span key={i} className="inline-grid grid-cols-[auto_auto_auto] items-start">
                  <span>{piece.lead}</span>
                  <input
                    ref={(el) => {
                      boxRefs.current[k] = el;
                    }}
                    value={values[k] ?? ""}
                    readOnly={!!graded}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\s/g, "");
                      setValues((cur) => {
                        const copy = [...cur];
                        copy[k] = v;
                        return copy;
                      });
                      player.cancelReplays();
                    }}
                    onFocus={() => (lastBox.current = k)}
                    onKeyDown={onBoxKey(k)}
                    aria-label={fill(tr("dictation.box"), { n: k + 1 })}
                    aria-invalid={mark === false || undefined}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    style={{ width: `${Math.max(3, piece.length + 1) + 1}ch` }}
                    className={cn(
                      "h-10 min-w-0 rounded-lg border border-input bg-card px-1.5 text-center text-base outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 max-md:h-11",
                      mark === true && "border-success bg-success/10",
                      mark === false && "border-destructive bg-destructive/10",
                    )}
                  />
                  <span>{piece.trail}</span>
                  {mark === false && (
                    <small className="col-start-2 text-center text-xs font-semibold leading-4 text-success">{graded!.expected[k]}</small>
                  )}
                </span>
              );
            })}
          </div>

          {graded ? (
            <div
              className={cn(
                "space-y-2 rounded-2xl border p-4",
                allOk ? "border-success/40 bg-success/10" : "border-destructive/40 bg-destructive/8",
              )}
            >
              <b lang="en" className={cn("block", allOk ? "text-success" : "text-destructive")}>
                {graded.text}
              </b>
              <p>{graded.vi}</p>
              <p className="text-sm text-muted-foreground">
                {fill(tr("dictation.score"), { x: graded.correct, y: graded.total, xp: graded.firstScore?.xp ?? 0 })}
                {!allOk && ` · ${tr("dictation.fixNote")}`}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                {!allOk && (
                  <Button variant="card" size="form" onClick={fix}>
                    {tr("dictation.fix")}
                  </Button>
                )}
                <Button ref={nextRef} size="form" className="font-bold" disabled={pending} onClick={next}>
                  {tr(isLast ? "dictation.toSummary" : "dictation.next")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground" aria-live="polite">
                {fill(tr("dictation.filled"), { x: filled, y: positions.length })}
              </span>
              <span className="flex gap-2">
                <Button variant="ghost" className="h-11 px-4 font-semibold" onClick={hint} onPointerDown={(e) => e.preventDefault()}>
                  {tr("dictation.hint")}
                </Button>
                <Button size="form" className="font-bold" disabled={pending} onClick={check}>
                  {tr("dictation.check")}
                  <KbdHint keys="Enter" />
                </Button>
              </span>
            </div>
          )}
          <p className="hidden text-center text-xs text-muted-foreground md:block">{tr("dictation.keys")}</p>
        </section>
      </main>
    </div>
  );
}
