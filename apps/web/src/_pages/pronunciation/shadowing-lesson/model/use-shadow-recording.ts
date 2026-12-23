"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { autoStopSeconds } from "@exam-prep/core/src/modules/shadowing/domain/score";
import { scoreShadowAction, writingSpeakingUpload } from "@/shared/api";
import { appSpeechAvailable, fill, listenApp, useRecorder } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Lesson, Result } from "./player-types";
import type { useShadowPlayback } from "./use-shadow-playback";

export function useShadowRecording(lesson: Lesson, playback: ReturnType<typeof useShadowPlayback>, locale: Locale) {
  const tr = (key: string) => t(locale, key);
  const lines = lesson.lines;
  const { at, opts, durations, halt, setNote } = playback;
  const [scoring, setScoring] = useState(false);
  const [results, setResults] = useState<Record<number, Result>>({});
  const browserRecorder = useRecorder();
  const [listening, setListening] = useState(false);
  const session = useRef<ReturnType<typeof listenApp> | null>(null);
  // In the app the shell listens (device speech); the recorder's `recording`/`stop` are mirrored from it.
  const recorder = listening
    ? { ...browserRecorder, recording: true, stop: () => session.current?.stop() }
    : browserRecorder;

  useEffect(() => () => session.current?.cancel(), []);

  const scoreHeard = async (text: string) => {
    setScoring(true);
    try {
      const result = await scoreShadowAction<Result>(lesson.id, at, text);
      setResults((r) => ({ ...r, [at]: result }));
      if (result.xp) toast.success(fill(tr("shadowing.xp"), { n: result.xp }));
    } catch {
      setNote("noSpeech");
    } finally {
      setScoring(false);
    }
  };

  const recordInApp = async () => {
    if (session.current) return session.current.stop();
    halt();
    setNote(null);
    const seconds = durations.current[at] ?? lines[at].seconds;
    const current = listenApp({ seconds: autoStopSeconds(seconds / Math.min(1, opts.speed)) });
    session.current = current;
    setListening(true);
    const heard = await current.done;
    session.current = null;
    setListening(false);
    if ("error" in heard) {
      if (heard.error === "cancelled") return;
      return setNote(heard.error === "denied" ? "micDenied" : heard.error === "no-speech" ? "silent" : "noSpeech");
    }
    if (!heard.text.trim()) return setNote("silent");
    await scoreHeard(heard.text);
  };

  const record = async () => {
    if (appSpeechAvailable()) return recordInApp();
    if (browserRecorder.recording) return browserRecorder.stop();
    halt();
    setNote(null);
    if (recorder.mic === "unsupported") return setNote("micUnsupported");
    if (recorder.mic === "denied") return setNote("micDenied");
    const seconds = durations.current[at] ?? lines[at].seconds;
    const take = await browserRecorder.start(autoStopSeconds(seconds / Math.min(1, opts.speed)));
    if (!take) return setNote("micDenied");
    if (take.silent) return setNote("silent");
    setScoring(true);
    let text: string;
    try {
      const form = new FormData();
      form.set("audio", take.blob, "shadow.webm");
      form.set("durationMs", String(Math.round(take.durationMs)));
      const heard = await writingSpeakingUpload<{ status: "done"; text: string } | { status: "unavailable" }>(
        "/ielts/speaking/transcribe",
        form,
      );
      if (heard.status !== "done") return setNote("noSpeech");
      text = heard.text;
    } catch {
      return setNote("noSpeech");
    } finally {
      setScoring(false);
    }
    if (!text.trim()) return setNote("silent");
    await scoreHeard(text);
  };

  return { recorder, scoring, results, record };
}
