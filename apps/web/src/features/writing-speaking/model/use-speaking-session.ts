"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { withRoadNode } from "@/entities/learning-road";
import { writingSpeakingApiAction, writingSpeakingUpload } from "@/shared/api";
import { fill, useRecorder, type Recording } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { SpeakingTaking } from "./writing-speaking-types";

export const MAX_SECONDS: Record<number, number> = { 1: 30, 2: 120, 3: 60 };

export type SpeakingPhase = "ready" | "prep" | "rec" | "done" | "uploading" | "silent" | "uploadErr";

function useExaminerVoice() {
  const [ttsError, setTtsError] = useState(false);
  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return setTtsError(true);
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      u.rate = 0.95;
      u.onerror = (e) => {
        if (e.error !== "interrupted" && e.error !== "canceled") setTtsError(true);
      };
      window.speechSynthesis.speak(u);
    } catch {
      setTtsError(true);
    }
  }, []);
  return { ttsError, speak };
}

export function useSpeakingSession({
  data,
  locale,
  prepSeconds,
  impromptu,
  roadNode,
}: {
  data: SpeakingTaking;
  locale: Locale;
  prepSeconds: number;
  impromptu: boolean;
  roadNode: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const attemptId = data.attempt.id;
  const qs = data.questions;
  const answered = useMemo(() => new Set(data.answers.map((a) => a.index)), [data.answers]);
  const [done, setDone] = useState<Set<number>>(answered);
  const [index, setIndex] = useState(() => qs.find((q) => !answered.has(q.index))?.index ?? qs.length - 1);
  const q = qs[index];
  const [phase, setPhase] = useState<SpeakingPhase>(q.part === 2 && prepSeconds > 0 ? "prep" : "ready");
  const [prepLeft, setPrepLeft] = useState(prepSeconds);
  const [last, setLast] = useState<Recording | null>(null);
  const [finishing, setFinishing] = useState(false);
  const recorder = useRecorder();
  const { ttsError, speak } = useExaminerVoice();
  const finished = useRef(false);

  useEffect(() => {
    if (recorder.mic === "granted" && !impromptu) speak(q.cue ? q.cue.title : q.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, recorder.mic]);

  useEffect(() => {
    if (phase !== "prep") return;
    const id = setInterval(() => setPrepLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const finish = useCallback(async () => {
    if (finished.current) return;
    finished.current = true;
    setFinishing(true);
    try {
      const res = await writingSpeakingApiAction<{ xp: number }>("POST", `/ielts/speaking/attempts/${attemptId}/finish`);
      if (res.xp) toast.success(fill(tr("writingSpeaking.xpGained"), { n: res.xp }));
      router.push(withRoadNode(`/ielts/feedback/speaking/${attemptId}`, roadNode));
    } catch {
      finished.current = false;
      setFinishing(false);
      toast.error(tr("writingSpeaking.submitFailed"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, router, roadNode]);

  const markDone = useCallback(
    (no: number) => {
      const doneNow = new Set(done).add(no);
      setDone(doneNow);
      const next = qs.find((x) => x.index > index && !doneNow.has(x.index)) ?? qs.find((x) => !doneNow.has(x.index));
      setLast(null);
      if (!next) return void finish();
      setIndex(next.index);
      setPrepLeft(prepSeconds);
      setPhase(next.part === 2 && prepSeconds > 0 ? "prep" : "ready");
    },
    [done, qs, index, finish, prepSeconds],
  );

  const upload = useCallback(
    async (r: Recording) => {
      setPhase("uploading");
      const form = new FormData();
      form.append("index", String(q.index));
      form.append("durationMs", String(r.durationMs));
      form.append("silent", r.silent ? "true" : "false");
      if (!r.silent) form.append("audio", new File([r.blob], `${q.index}.webm`, { type: r.mimeType }));
      try {
        await writingSpeakingUpload(`/ielts/speaking/attempts/${attemptId}/answers`, form);
        markDone(q.index);
      } catch {
        setPhase("uploadErr");
      }
    },
    [attemptId, markDone, q.index],
  );

  const record = async () => {
    window.speechSynthesis?.cancel();
    setPhase("rec");
    const r = await recorder.start(MAX_SECONDS[q.part]);
    if (!r) return setPhase("ready");
    setLast(r);
    if (r.silent) return setPhase("silent");
    if (q.part === 2) return setPhase("done");
    void upload(r);
  };

  const skip = async () => {
    try {
      await writingSpeakingApiAction("POST", `/ielts/speaking/attempts/${attemptId}/skip`, { index: q.index });
    } catch {
      return toast.error(tr("writingSpeaking.submitFailed"));
    }
    markDone(q.index);
  };

  const isLast = qs.every((x) => x === q || done.has(x.index));

  return { qs, q, done, phase, setPhase, prepLeft, last, finishing, recorder, ttsError, speak, finish, upload, record, skip, isLast };
}

export type SpeakingSession = ReturnType<typeof useSpeakingSession>;
