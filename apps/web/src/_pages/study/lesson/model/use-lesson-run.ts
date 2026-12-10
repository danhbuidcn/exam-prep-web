"use client";

import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@exam-prep/core/src/modules/lesson/domain/types";
import { flattenSteps } from "@exam-prep/core/src/modules/lesson/domain/catalog";
import { isStepDone } from "@exam-prep/core/src/modules/lesson/domain/grade";
import { finishLessonAction } from "@/shared/api";
import { emptyProgress, loadProgress, saveProgress, type LessonProgress, type StepAnswer } from "@/features/lesson-progress";

export function useLessonRun(lesson: Lesson) {
  const steps = flattenSteps(lesson);
  const n = steps.length;
  const [p, setP] = useState<LessonProgress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [finishError, setFinishError] = useState(false);
  const finishing = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setP(loadProgress(lesson.code) ?? emptyProgress());
    setReady(true);
  }, [lesson.code]);

  useEffect(() => {
    if (ready && !saveProgress(lesson.code, p)) setSaveFailed(true);
  }, [ready, p, lesson.code]);

  const atSummary = p.pos > n;
  useEffect(() => {
    if (!ready || !atSummary || p.done || finishing.current) return;
    finishing.current = true;
    finishLessonAction(lesson.code)
      .then(({ xp }) => {
        setFinishError(false);
        setP((cur) => ({ ...cur, done: true, xp }));
      })
      .catch(() => setFinishError(true))
      .finally(() => {
        finishing.current = false;
      });
  }, [ready, atSummary, p.done, lesson.code]);

  useEffect(() => {
    if (ready) bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [ready, p.pos, p.answers, p.extra]);

  const cur = p.pos >= 1 && p.pos <= n ? steps[p.pos - 1] : null;
  const part = atSummary ? lesson.sections.length : cur ? cur.section : 0;
  const curDone = cur ? (cur.step.kind === "teach" ? true : isStepDone(p.answers[cur.index]?.state ?? "none")) : false;

  const advance = () => setP((c) => ({ ...c, pos: c.pos + 1 }));
  const resolve = (index: number, a: StepAnswer) => setP((c) => ({ ...c, answers: { ...c.answers, [index]: a } }));
  const more = () => cur && setP((c) => ({ ...c, extra: { ...c.extra, [cur.index]: (c.extra[cur.index] ?? 0) + 1 } }));

  return { steps, n, p, ready, saveFailed, finishError, bottom, atSummary, cur, part, curDone, advance, resolve, more };
}
