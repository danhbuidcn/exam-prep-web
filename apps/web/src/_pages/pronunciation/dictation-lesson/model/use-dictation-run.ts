"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import { useAudioRate } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { lessonTitle, type DictationMode } from "@/features/dictation";
import { usePlayerSettings, useSentencePlayer } from "./use-sentence-player";
import type { CheckResult, DictationLesson, Summary } from "./dictation-types";

export function useDictationRun({
  lesson,
  attempt,
  mode,
  locale,
  prior,
}: {
  lesson: DictationLesson;
  attempt: { id: string; index: number } | null;
  mode: DictationMode;
  locale: Locale;
  /** Saved result of `lesson.lastDoneId`: shown as is until the learner redoes the lesson. */
  prior: Summary | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const title = lessonTitle(lesson, locale);
  const total = lesson.sentences.length;
  const attemptId = useRef<string | null>(prior ? lesson.lastDoneId : (attempt?.id ?? null));
  const [index, setIndex] = useState(Math.min(Math.max(0, attempt?.index ?? 0), total - 1));
  const snapshots = useRef<Record<number, { values: string[]; graded: CheckResult | null; revealed: string | null }>>({});
  const [values, setValues] = useState<string[]>([]);
  const [graded, setGraded] = useState<CheckResult | null>(null);
  const [summary, setSummary] = useState<Summary | null>(prior);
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
    if (attemptId.current)
      await learningApiAction("PUT", `/ielts/dictation/attempts/${attemptId.current}`, { index }).catch(() => undefined);
  }, [index]);
  const ensureAttempt = async () => {
    attemptId.current ??= (await learningApiAction<{ id: string }>("POST", `/ielts/dictation/${lesson.id}/attempts`, { mode })).id;
    return attemptId.current;
  };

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
        const res = await learningApiAction<CheckResult>("POST", `/ielts/dictation/attempts/${await ensureAttempt()}/check`, {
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

  const next = () => {
    player.stop();
    if (isLast) {
      run(async () => {
        try {
          setSummary(await learningApiAction<Summary>("GET", `/ielts/dictation/attempts/${attemptId.current}/summary`));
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

  return {
    title,
    total,
    attemptId,
    index,
    snapshots,
    values,
    setValues,
    graded,
    summary,
    savedWrong,
    setSavedWrong,
    revealed,
    setRevealed,
    rate,
    setRate,
    speed,
    settings,
    updateSettings,
    pending,
    run,
    lastBox,
    boxRefs,
    nextRef,
    sentence,
    boxOf,
    positions,
    player,
    filled,
    isLast,
    focusBox,
    savePosition,
    ensureAttempt,
    leave,
    check,
    fix,
    go,
    canBack,
    back,
    next,
    redo,
  };
}

export type DictationRun = ReturnType<typeof useDictationRun>;
