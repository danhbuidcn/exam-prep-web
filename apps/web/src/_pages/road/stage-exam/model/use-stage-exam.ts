"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UnitExam, UnitExamResult } from "@exam-prep/core";
import { ROAD_DAY_JUST_KEY } from "@/entities/learning-road";
import { t, type Locale } from "@exam-prep/i18n";
import { finishExamAction, startExamAction } from "../api/stage-exam-actions";

export type UnitInfo = { no: number; topic: string; lastDay: number; nextUnit: number | null; questions: number; minutes: number };
export type Stage = "intro" | "loading" | "question" | "grading" | "result";

export function useStageExam(unit: UnitInfo | null, locale: Locale) {
  const [stage, setStage] = useState<Stage>("intro");
  const [exam, setExam] = useState<UnitExam | null>(null);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<UnitExamResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const graded = useRef(false);

  const start = async () => {
    if (!unit) return;
    setStage("loading");
    setError(null);
    graded.current = false;
    const res = await startExamAction(unit.no);
    if (!res.ok) {
      setError(t(locale, "exam.error"));
      return setStage("intro");
    }
    setExam(res.exam);
    setPicks(Array(res.exam.questions.length).fill(null));
    setIndex(0);
    setLeft(res.exam.minutes * 60);
    setStage("question");
  };

  const finish = useCallback(
    async (finalPicks: (number | null)[]) => {
      if (!exam || graded.current) return;
      graded.current = true;
      setStage("grading");
      const res = await finishExamAction(exam.id, finalPicks);
      if (!res.ok) {
        graded.current = false;
        setError(t(locale, "exam.gradeError"));
        return setStage("question");
      }
      setResult(res.result);
      if (res.result.passed && unit) {
        try {
          sessionStorage.setItem(ROAD_DAY_JUST_KEY, JSON.stringify({ day: unit.lastDay, key: `d${unit.lastDay}i1`, allDone: true }));
        } catch {}
      }
      setStage("result");
    },
    [exam, locale, unit],
  );

  useEffect(() => {
    if (stage !== "question") return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [stage]);
  useEffect(() => {
    if (stage === "question" && left === 0 && exam) void finish(picks);
  }, [stage, left, exam, picks, finish]);

  const pick = (k: number) => {
    if (picks[index] != null) return;
    setPicks((old) => old.map((p, i) => (i === index ? k : p)));
  };
  const next = () => {
    if (index + 1 >= (exam?.questions.length ?? 0)) void finish(picks);
    else setIndex((i) => i + 1);
  };

  return { stage, exam, index, picks, left, result, error, start, pick, next };
}

export type StageExam = ReturnType<typeof useStageExam>;
