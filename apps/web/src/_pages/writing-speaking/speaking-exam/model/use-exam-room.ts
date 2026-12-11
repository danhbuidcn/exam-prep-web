"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ExamPlan } from "@exam-prep/core";
import { writingSpeakingApiAction, writingSpeakingUpload } from "@/shared/api";
import { useRecorder, type Recording } from "@/shared/lib";
import type { ExamPhase, GradedAnswer, Outcome, Summary } from "./exam-types";

const speak = (text: string) => {
  try {
    window.speechSynthesis?.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.95;
    window.speechSynthesis?.speak(u);
  } catch {}
};

export function useExamRoom(plan: ExamPlan, exitHref: string) {
  const router = useRouter();
  const qs = plan.questions;
  const [i, setI] = useState(0);
  const q = qs[i];
  const startPhase = (k: number): ExamPhase => (qs[k].prepSeconds > 0 ? "prep" : "ready");
  const [phase, setPhase] = useState<ExamPhase>(() => startPhase(0));
  const [prepLeft, setPrepLeft] = useState(qs[0].prepSeconds);
  const [graded, setGraded] = useState<GradedAnswer[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loadFail, setLoadFail] = useState(false);
  const recorder = useRecorder();
  const attempt = useRef<{ rec: Recording; transcript: string | null } | null>(null);

  useEffect(() => {
    if (recorder.mic === "granted" && !summary) speak(q.cue ? q.cue.title : q.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, recorder.mic, summary]);
  useEffect(() => {
    if (phase !== "prep") return;
    const id = setInterval(() => setPrepLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const finish = useCallback(async () => {
    if (!graded.length) return router.push(exitHref);
    try {
      setSummary(await writingSpeakingApiAction<Summary>("POST", "/ielts/speaking/exam/finish", { answers: graded }));
    } catch {
      setLoadFail(true);
    }
  }, [exitHref, router, graded]);

  const goNext = () => {
    attempt.current = null;
    if (i + 1 >= qs.length) return void finish();
    setI(i + 1);
    setPrepLeft(qs[i + 1].prepSeconds);
    setPhase(startPhase(i + 1));
  };

  const grade = useCallback(async () => {
    const a = attempt.current;
    if (!a) return;
    setPhase("grading");
    try {
      if (a.transcript === null) {
        const form = new FormData();
        form.append("durationMs", String(a.rec.durationMs));
        form.append("audio", new File([a.rec.blob], "answer.webm", { type: a.rec.mimeType }));
        const stt = await writingSpeakingUpload<{ status: string; text?: string }>("/ielts/speaking/transcribe", form);
        if (stt.status !== "done") return setPhase("failed");
        a.transcript = stt.text ?? "";
      }
      const out = await writingSpeakingApiAction<Outcome>("POST", "/ielts/speaking/exam/answer", {
        part: q.part,
        question: q.text,
        transcript: a.transcript,
        durationMs: a.rec.durationMs,
      });
      if (out.status === "done") {
        setGraded((g) => [...g, { part: q.part, question: q.text, result: out.result }]);
        return setPhase("fb");
      }
      setPhase(out.status === "too_short" ? "short" : out.status);
    } catch {
      setPhase("failed");
    }
  }, [q]);

  const record = async () => {
    window.speechSynthesis?.cancel();
    setPhase("rec");
    const r = await recorder.start(q.speakSeconds);
    if (!r) return setPhase(startPhase(i));
    if (r.silent) return setPhase("silent");
    attempt.current = { rec: r, transcript: null };
    void grade();
  };

  return {
    qs,
    i,
    q,
    phase,
    prepLeft,
    graded,
    summary,
    loadFail,
    recorder,
    speak,
    finish,
    goNext,
    grade,
    record,
    isLast: i + 1 >= qs.length,
  };
}

export type ExamRoomState = ReturnType<typeof useExamRoom>;
