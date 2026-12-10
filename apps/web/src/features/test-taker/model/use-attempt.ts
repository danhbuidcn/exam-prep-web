"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { withRoadNode } from "@/entities/learning-road";
import type { AttemptRow, TestRow } from "@exam-prep/core";
import type { AttemptAnswers } from "@exam-prep/shared";
import { saveAttemptAction, submitAttemptAction } from "../api/test-taker-actions";

export type ExamInfo = { parentId: string; number: number; count: number };

export function useAttempt({
  attempt,
  test,
  exam,
  roadNode,
}: {
  attempt: AttemptRow;
  test: TestRow;
  exam?: ExamInfo;
  roadNode: string | null;
}) {
  const router = useRouter();
  const storageKey = `attempt:${attempt.id}`;
  const skill = test.skill as "listening" | "reading";
  const [answers, setAnswers] = useState<AttemptAnswers>(attempt.answers ?? {});
  const [saveFailed, setSaveFailed] = useState(false);
  const [restored, setRestored] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [pending, run] = useTransition();
  const [now, setNow] = useState(() => Date.now());
  const mounted = useRef(Date.now());
  const submitted = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as AttemptAnswers | null;
      if (saved && Object.keys(saved).length >= Object.keys(attempt.answers ?? {}).length) setAnswers(saved);
    } catch {}
    setRestored(true);
  }, [storageKey, attempt.answers]);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {}
  }, [answers, storageKey, restored]);
  useEffect(() => {
    router.prefetch(exam ? `/ielts/exam/run/${exam.parentId}` : `/ielts/${skill}/${test.id}/result?attempt=${attempt.id}`);
    router.prefetch(exam ? "/ielts/exam" : "/ielts/mock-tests");
  }, [router, exam, skill, test.id, attempt.id]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = (attempt.elapsed_seconds ?? 0) + Math.floor((now - mounted.current) / 1000);
  const remaining = attempt.deadline_at ? Math.floor((new Date(attempt.deadline_at).getTime() - now) / 1000) : null;

  const sync = useCallback(async () => {
    const ok = await saveAttemptAction(attempt.id, answers, elapsed);
    setSaveFailed(!ok);
    return ok;
  }, [attempt.id, answers, elapsed]);

  const submit = useCallback(
    (auto = false, onFail?: () => void) =>
      run(async () => {
        if (submitted.current) return;
        submitted.current = true;
        const res = await submitAttemptAction(attempt.id, answers, elapsed);
        if (!res.ok) {
          submitted.current = false;
          setSaveFailed(true);
          onFail?.();
          return;
        }
        try {
          localStorage.removeItem(storageKey);
        } catch {}
        router.push(
          exam
            ? `/ielts/exam/run/${exam.parentId}`
            : withRoadNode(`/ielts/${skill}/${test.id}/result?attempt=${attempt.id}${auto ? "&timeup=1" : ""}`, roadNode),
        );
        router.refresh();
      }),
    [answers, attempt.id, elapsed, exam, roadNode, router, skill, storageKey, test.id],
  );

  useEffect(() => {
    if (remaining !== null && remaining <= 0 && !submitted.current) {
      setTimeUp(true);
      submit(true);
    }
  }, [remaining, submit]);

  const leave = (href: string) =>
    run(async () => {
      await sync();
      router.push(href);
    });
  const setAnswer = (id: string, value: string | string[]) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], value } }));
  const toggleFlag = (id: string) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], flagged: !cur[id]?.flagged } }));

  return { skill, answers, setAnswer, toggleFlag, elapsed, remaining, saveFailed, timeUp, pending, sync, submit, leave };
}

export type Attempt = ReturnType<typeof useAttempt>;
