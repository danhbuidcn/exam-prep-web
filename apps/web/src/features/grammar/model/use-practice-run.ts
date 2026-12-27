"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { learningApiAction } from "@/shared/api";
import { playAnswerSound } from "@/shared/lib";
import { sameAnswer, useRetry, useStepNav } from "@/shared/ui";
import type { AnswerResult } from "../ui/grammar-shared";
import { LETTERS, type Done, type PracticeFeedback, type PracticeItem } from "./practice-types";

export { LETTERS, type Done, type PracticeItem } from "./practice-types";

export function usePracticeRun({
  items,
  prior,
  mode,
}: {
  items: PracticeItem[];
  prior: Record<string, string>;
  mode: "lesson" | "mistakes";
}) {
  const N = items.length;
  const [results, setResults] = useState<Record<string, Done>>(() => {
    const out: Record<string, Done> = {};
    for (const { exercise: e } of items) {
      const p = prior[e.id];
      if (p === undefined) continue;
      out[e.id] = {
        ok: p.startsWith("+"),
        answer: p.slice(1),
        answers: e.answers ?? [],
        alreadyCorrect: Boolean(e.alreadyCorrect),
        explanationVi: e.explanationVi ?? null,
        explanationEn: e.explanationEn ?? null,
      };
    }
    return out;
  });
  const firstOpen = items.findIndex(({ exercise }) => !(exercise.id in prior));
  const nav = useStepNav(N + 1, firstOpen < 0 ? N : firstOpen);
  const { index } = nav;
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<PracticeFeedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [review, setReview] = useState(firstOpen < 0);
  const inputRef = useRef<HTMLInputElement>(null);

  const item = index < N ? items[index] : null;
  const e = item?.exercise;
  const done = e ? results[e.id] : undefined;
  const final = Boolean(done);
  const retry = useRetry(index);
  const locked = final && retry.state !== "again";
  const shownValue = done && locked ? (done.answer === "__ok__" ? "" : done.answer) : value;

  const submit = useCallback(
    async (alreadyCorrect = false) => {
      if (!item || !e || busy || final) return;
      const answer = alreadyCorrect ? "" : value.trim();
      if (!alreadyCorrect && !answer) return;
      setBusy(true);
      setError(false);
      try {
        const result = await learningApiAction<AnswerResult>("POST", "/ielts/grammar/answers", {
          lessonId: item.lessonId,
          exerciseId: e.id,
          answer,
          ...(alreadyCorrect ? { alreadyCorrect: true } : {}),
          ...(feedback?.kind === "typo" ? { retry: true } : {}),
          ...(mode === "mistakes" ? { fromMistakes: true } : {}),
        });
        if (result.verdict === "typo") {
          setFeedback({ kind: "typo" });
          inputRef.current?.focus();
        } else {
          setFeedback({ kind: "final", result });
          retry.first(result.verdict === "correct");
          playAnswerSound(result.verdict === "correct");
          setResults((r) => ({
            ...r,
            [e.id]: {
              ok: result.verdict === "correct",
              answer: alreadyCorrect ? "__ok__" : answer,
              answers: result.answers,
              alreadyCorrect: result.alreadyCorrect,
              explanationVi: result.explanationVi,
              explanationEn: result.explanationEn,
            },
          }));
        }
      } catch {
        setError(true);
      } finally {
        setBusy(false);
      }
    },
    [item, e, busy, final, value, feedback, mode, retry],
  );

  const checkAgain = useCallback(
    (alreadyCorrect = false) => {
      const r = feedback?.kind === "final" ? feedback.result : null;
      if (!e || !r || (!alreadyCorrect && !value.trim())) return;
      const right = alreadyCorrect ? r.alreadyCorrect : e.type === "recognition" ? value === r.answers[0] : sameAnswer(value, r.answers);
      retry.second(right);
      playAnswerSound(right);
    },
    [e, feedback, value, retry],
  );
  const tryAgain = () => {
    retry.again();
    setValue("");
    setTimeout(() => inputRef.current?.focus());
  };
  const { next } = nav;
  const [shownIndex, setShownIndex] = useState(index);
  if (shownIndex !== index) {
    setShownIndex(index);
    setFeedback(null);
    setValue("");
    setError(false);
  }

  useEffect(() => {
    if (e && e.type !== "recognition") inputRef.current?.focus();
  }, [e]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (
        !e ||
        ev.ctrlKey ||
        ev.metaKey ||
        ev.altKey ||
        (target?.tagName === "BUTTON" && target.getAttribute("role") !== "radio") ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "A"
      )
        return;
      if (ev.key === "Enter") {
        ev.preventDefault();
        if (!final) void submit();
        else if (retry.state === "again") checkAgain();
        else if (retry.state !== "wrong" && index === nav.max) next();
        return;
      }
      if (e.type === "recognition" && !locked && target?.tagName !== "INPUT") {
        const k = ev.key.toUpperCase();
        const i = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : "1234".indexOf(ev.key);
        if (i >= 0 && i < (e.options?.length ?? 0)) setValue(LETTERS[i]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [e, final, locked, index, nav.max, next, submit, retry.state, checkAgain]);

  const result: AnswerResult | null =
    feedback?.kind === "final"
      ? feedback.result
      : done
        ? {
            verdict: done.ok ? "correct" : "wrong",
            answers: done.answers,
            alreadyCorrect: done.alreadyCorrect,
            explanationVi: done.explanationVi,
            explanationEn: done.explanationEn,
            xp: 0,
          }
        : null;
  const ok = result?.verdict === "correct" || retry.state === "late";

  return {
    N,
    results,
    nav,
    index,
    value,
    setValue,
    feedback,
    busy,
    error,
    review,
    setReview,
    inputRef,
    item,
    e,
    final,
    retry,
    locked,
    shownValue,
    submit,
    checkAgain,
    tryAgain,
    next,
    result,
    ok,
  };
}

export type PracticeRun = ReturnType<typeof usePracticeRun>;
