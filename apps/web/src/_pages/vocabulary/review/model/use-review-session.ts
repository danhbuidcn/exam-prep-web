"use client";

import { playAnswerSound } from "@/shared/lib";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import type { SessionStep, SrsSettings } from "@/features/vocabulary";
import { t, type Locale } from "@exam-prep/i18n";
import { advanceQueue, typedOk, type Rating, type ReviewFeedback } from "./review-queue";
import { useReviewKeys } from "./use-review-keys";

export type ReviewSessionData = { sessionId: string; settings: SrsSettings; steps: SessionStep[] };

export function useReviewSession(session: ReviewSessionData, locale: Locale) {
  const tr = (key: string) => t(locale, key);
  const { steps, sessionId } = session;
  const [queue, setQueue] = useState(steps);
  const requeued = useRef(new Set<string>());
  const [done, setDone] = useState(0);
  const [mode, setMode] = useState(session.settings.mode);
  const [modeOpen, setModeOpen] = useState(false);
  const pool = useRef<SessionStep[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(0);
  const [typed, setTyped] = useState("");
  const [sentence, setSentence] = useState("");
  const [feedback, setFeedback] = useState<ReviewFeedback | null>(null);
  const [pending, setPending] = useState(false);
  const firstTry = useRef(new Map<string, boolean>());
  const [answered, setAnswered] = useState(0);
  const [xp, setXp] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const step = queue[0];
  const total = done + queue.length;
  const finished = steps.length > 0 && !step;
  const retry = step ? requeued.current.has(step.key) : false;

  useEffect(() => {
    if (feedback) nextRef.current?.focus({ preventScroll: true });
  }, [feedback]);

  useEffect(() => {
    if (!finished) return;
    learningApiAction<{ xp: number }>("POST", `/ielts/vocab/sessions/${sessionId}/finish`, undefined, "/ielts/vocab")
      .then((r) => setXp(r.xp))
      .catch(() => setXp(0));
  }, [finished, sessionId]);

  const answer = useCallback(
    async (rating: Rating, opts: { correct: boolean; usedHint?: boolean; msg?: string }) => {
      if (!step || !step.direction || step.exercise === "intro") return;
      if (step.exercise !== "flip") playAnswerSound(opts.correct);
      if (!firstTry.current.has(step.key)) firstTry.current.set(step.key, opts.correct);
      setAnswered((n) => n + 1);
      setPending(true);
      let nextDays: number | undefined;
      try {
        const res = await learningApiAction<{ nextDays: number }>("POST", "/ielts/vocab/answers", {
          userWordId: step.userWordId,
          direction: step.direction,
          rating,
          exercise: step.exercise,
          usedHint: Boolean(opts.usedHint),
          correct: opts.correct,
          sessionId,
        });
        nextDays = res.nextDays;
      } catch {
        toast.error(tr("vocab.failed"));
      } finally {
        setPending(false);
      }
      setFeedback({
        ok: opts.correct,
        hint: opts.correct && opts.usedHint,
        nextDays,
        msg: opts.msg,
        comesBack: !opts.correct && !requeued.current.has(step.key),
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step, sessionId],
  );

  const next = useCallback(() => {
    if (!step) return;
    const correct = step.exercise === "intro" || !feedback || feedback.ok || Boolean(feedback.later);
    setQueue(advanceQueue(queue, correct, requeued.current));
    setDone((n) => n + 1);
    setFlipped(false);
    setPicked(null);
    setHint(0);
    setTyped("");
    setSentence("");
    setFeedback(null);
  }, [step, feedback, queue]);

  const pick = useCallback(
    (i: number) => {
      if (!step?.choices || feedback || pending) return;
      setPicked(i);
      const ok = i === step.answer;
      void answer(ok ? "good" : "again", { correct: ok });
    },
    [step, feedback, pending, answer],
  );

  const checkTyping = () => {
    if (!step || feedback || pending || !typed.trim()) return;
    const ok = typedOk(typed, step.word.text, step.word.variants);
    void answer(ok ? "good" : "again", { correct: ok, usedHint: hint > 0 });
  };

  const checkSentence = async () => {
    if (!step || feedback || pending) return;
    if (!sentence.trim()) return toast(tr("vocab.s.writeFirst"));
    setPending(true);
    let res: { status: string; rating?: Rating; noteVi?: string } = { status: "error" };
    try {
      res = await learningApiAction("POST", "/ielts/vocab/sentence", { word: step.word.text, sentence: sentence.trim().slice(0, 300) });
    } catch {}
    setPending(false);
    if (res.status === "done" && res.rating) return answer(res.rating, { correct: res.rating !== "again", msg: res.noteVi });
    setFeedback({ ok: true, later: true });
  };

  useReviewKeys({ step, feedback, flipped, pending, modeOpen, next, setFlipped, pick, answer });

  const changeMode = (m: string) => {
    const nextMode = m as SrsSettings["mode"];
    if (nextMode === mode) return;
    const fits = (c: SessionStep) => c.exercise === "intro" || nextMode === "mixed" || c.direction === nextMode;
    const order = new Map(steps.map((c, i) => [c.key, i]));
    const rest = [...queue.slice(1), ...pool.current];
    const keep = rest.filter(fits).sort((a, b) => (order.get(a.key) ?? 0) - (order.get(b.key) ?? 0));
    pool.current = rest.filter((c) => !fits(c));
    setQueue(queue.length ? [queue[0], ...keep] : keep);
    setMode(nextMode);
    const exercises = session.settings.exercises.filter((e) => nextMode !== "recognition" || e === "flip" || e === "choice");
    learningApiAction(
      "PUT",
      "/ielts/vocab/settings",
      { mode: nextMode, batch: session.settings.batch, exercises: exercises.length ? exercises : ["flip", "choice"] },
      "/ielts/vocab",
    ).catch(() => toast.error(tr("vocab.failed")));
  };

  return {
    step,
    done,
    total,
    finished,
    retry,
    mode,
    modeOpen,
    setModeOpen,
    changeMode,
    flipped,
    setFlipped,
    picked,
    hint,
    setHint,
    typed,
    setTyped,
    sentence,
    setSentence,
    feedback,
    pending,
    answered,
    xp,
    firstTry: firstTry.current,
    nextRef,
    answer,
    next,
    pick,
    checkTyping,
    checkSentence,
  };
}

export type ReviewSession = ReturnType<typeof useReviewSession>;
