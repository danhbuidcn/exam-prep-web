"use client";

import { useState } from "react";
import { toast } from "sonner";
import { autoStopSeconds } from "@exam-prep/core/src/modules/shadowing/domain/score";
import { scoreShadowAction, writingSpeakingUpload } from "@/shared/api";
import { fill, useRecorder } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Lesson, Result } from "./player-types";
import type { useShadowPlayback } from "./use-shadow-playback";

export function useShadowRecording(lesson: Lesson, playback: ReturnType<typeof useShadowPlayback>, locale: Locale) {
  const tr = (key: string) => t(locale, key);
  const lines = lesson.lines;
  const { at, opts, durations, halt, setNote } = playback;
  const [scoring, setScoring] = useState(false);
  const [results, setResults] = useState<Record<number, Result>>({});
  const recorder = useRecorder();

  const record = async () => {
    if (recorder.recording) return recorder.stop();
    halt();
    setNote(null);
    if (recorder.mic === "unsupported") return setNote("micUnsupported");
    if (recorder.mic === "denied") return setNote("micDenied");
    const seconds = durations.current[at] ?? lines[at].seconds;
    const take = await recorder.start(autoStopSeconds(seconds / Math.min(1, opts.speed)));
    if (!take) return setNote("micDenied");
    if (take.silent) return setNote("silent");
    setScoring(true);
    try {
      const form = new FormData();
      form.set("audio", take.blob, "shadow.webm");
      form.set("durationMs", String(Math.round(take.durationMs)));
      const heard = await writingSpeakingUpload<{ status: "done"; text: string } | { status: "unavailable" }>(
        "/ielts/speaking/transcribe",
        form,
      );
      if (heard.status !== "done") return setNote("noSpeech");
      if (!heard.text.trim()) return setNote("silent");
      const result = await scoreShadowAction<Result>(lesson.id, at, heard.text);
      setResults((r) => ({ ...r, [at]: result }));
      if (result.xp) toast.success(fill(tr("shadowing.xp"), { n: result.xp }));
    } catch {
      setNote("noSpeech");
    } finally {
      setScoring(false);
    }
  };

  return { recorder, scoring, results, record };
}
