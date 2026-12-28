"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { PronAnswer, PronKey, PronLearnerItem, PronResult, PronStepView } from "@exam-prep/core";
import { gradeItem } from "@exam-prep/core/src/modules/pronunciation/domain/grade";
import { ROAD_HREF } from "@/entities/learning-road";
import { useAudioRate, useEnterKey } from "@/shared/ui";
import { fill, playAnswerSound, useRecorder } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { PRON_HREF, stepFull } from "@/features/pronunciation";
import { finishPronAction, sayPronAction, startPronAction } from "../api/pronunciation-step-actions";
import { preloadAudio, useAnswerQueue, usePlayer } from "./pron-run";
import { answerOf, blankDraft, isReady, type Checked, type Draft } from "./item-draft";

export type Run = { id: string; items: PronLearnerItem[]; keys: PronKey[]; queue: number[]; pos: number; first: Record<number, boolean> };
export type Phase = "cards" | "ex" | "result";

/** `prior` is the saved result of a passed step: it is shown as is, and no run starts until the learner redoes it. */
export function usePronLesson(step: PronStepView, locale: Locale, roadNode: string | null, prior: PronResult | null) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const play = usePlayer();
  const answers = useAnswerQueue();
  const [audioRate, setAudioRate] = useAudioRate();
  const recorder = useRecorder();
  const hasCards = step.cards.length > 0;
  const [phase, setPhase] = useState<Phase>(prior ? "result" : hasCards ? "cards" : "ex");
  const [card, setCard] = useState(0);
  const [run, setRun] = useState<Run | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [busy, setBusy] = useState<"start" | "check" | "say" | "finish" | null>(null);
  const [failed, setFailed] = useState<"start" | "finish" | null>(null);
  const [result, setResult] = useState<PronResult | null>(prior);

  const title = tr("pronunciation.lessonTitle", { u: step.unitNo, step: stepFull(locale, step) });
  const exitHref = roadNode ? ROAD_HREF : PRON_HREF;

  const prefetched = useRef<ReturnType<typeof startPronAction> | null>(null);
  const start = useCallback(async () => {
    setBusy("start");
    setFailed(null);
    const out = await (prefetched.current ?? startPronAction(step.code));
    prefetched.current = null;
    setBusy(null);
    if (!out.ok) return setFailed("start");
    const { id, items, keys } = out.value;
    preloadAudio([...items.map((i) => i.audioUrl), ...keys.map((k) => k.audioUrl)]);
    setRun({ id, items, keys, queue: items.map((_, i) => i), pos: 0, first: {} });
    setDraft(blankDraft(items[0]));
    setChecked(null);
    setResult(null);
    setPhase("ex");
  }, [step.code]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current || prior) return;
    started.current = true;
    if (!hasCards) return void start();
    preloadAudio(step.cards.flatMap((c) => c.examples.map((ex) => ex.audioUrl)));
    prefetched.current = startPronAction(step.code);
  }, [hasCards, prior, start, step]);

  const index = run ? run.queue[run.pos] : -1;
  const item = run ? run.items[index] : null;
  const redo = run ? run.pos >= run.items.length : false;
  const lastInQueue = run ? run.pos + 1 >= run.queue.length : false;

  const settle = (outcome: Checked) => {
    setChecked(outcome);
    if (outcome.counted && !outcome.skipped) playAnswerSound(outcome.correct);
    if (!run || redo || !outcome.counted) return;
    setRun({ ...run, first: { ...run.first, [index]: outcome.correct }, queue: outcome.correct ? run.queue : [...run.queue, index] });
  };

  const answer = (value: PronAnswer, skipped?: boolean) => {
    if (!run || !item || busy) return;
    const key = run.keys[index];
    settle({ correct: !skipped && gradeItem(key.item, value), counted: true, skipped, item: key.item, audioUrl: key.audioUrl });
    answers.send(run.id, index, value);
  };
  const check = () => item && draft && isReady(item, draft) && answer(answerOf(item, draft));
  const skip = () => answer({ skip: true }, true);

  const record = async () => {
    if (!run || !item || busy) return;
    if (recorder.recording) return recorder.stop();
    const recording = await recorder.start(10);
    if (!recording) return toast.error(tr("pronunciation.micDenied"), { description: tr("pronunciation.micDeniedBody") });
    if (recording.silent) return toast(tr("pronunciation.silent"), { description: tr("pronunciation.silentBody") });
    const form = new FormData();
    form.set("audio", new File([recording.blob], "say", { type: recording.mimeType }));
    form.set("index", String(index));
    form.set("durationMs", String(recording.durationMs));
    setBusy("say");
    const out = await sayPronAction(run.id, form);
    setBusy(null);
    if (!out.ok) return toast.error(tr("pronunciation.error"));
    const v = out.value;
    settle({ correct: v.correct, counted: v.available, item: v.item, audioUrl: v.audioUrl, heard: v.heard, score: v.score });
  };

  const finish = async () => {
    if (!run) return;
    setBusy("finish");
    setFailed(null);
    await answers.settled();
    const out = await finishPronAction(run.id);
    setBusy(null);
    if (!out.ok) return setFailed("finish");
    setResult(out.value);
    setPhase("result");
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    if (!run) return;
    if (lastInQueue) return void finish();
    const pos = run.pos + 1;
    setRun({ ...run, pos });
    setDraft(blankDraft(run.items[run.queue[pos]]));
    setChecked(null);
    window.scrollTo({ top: 0 });
  };

  useEnterKey(() => {
    if (phase !== "ex" || !item || !draft || busy) return;
    if (checked) next();
    else if (item.type !== "say" && isReady(item, draft)) check();
  });

  let label: string;
  let bar: number;
  if (phase === "cards") {
    label = tr("pronunciation.cardBar", { x: card + 1, y: step.cards.length });
    bar = 0;
  } else if (phase === "ex" && run) {
    const n = run.items.length;
    label = redo
      ? tr("pronunciation.redoOf", { x: run.pos - n + 1, y: run.queue.length - n })
      : tr("pronunciation.qOf", { x: run.pos + 1, y: n });
    bar = (Math.min(run.pos, n) + (checked && !redo ? 1 : 0)) / n;
  } else {
    label = tr(phase === "result" ? "pronunciation.result" : "pronunciation.qOf", { x: 0, y: 0 });
    bar = phase === "result" ? 1 : 0;
  }

  return {
    play,
    audioRate,
    setAudioRate,
    recorder,
    phase,
    setPhase,
    card,
    setCard,
    run,
    setRun,
    draft,
    setDraft,
    checked,
    busy,
    failed,
    result,
    title,
    exitHref,
    start,
    item,
    redo,
    lastInQueue,
    check,
    skip,
    record,
    next,
    label,
    bar,
  };
}

export type PronLessonRun = ReturnType<typeof usePronLesson>;
