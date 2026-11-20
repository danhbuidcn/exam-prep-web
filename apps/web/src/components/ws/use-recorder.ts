"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MicState = "checking" | "prompt" | "granted" | "denied" | "unsupported";
export type Recording = { blob: Blob; durationMs: number; silent: boolean; mimeType: string };

/** RMS level (0–1) under which the input counts as silence. */
const SILENCE_LEVEL = 0.02;
/** Stop by itself after this long of silence once the learner has spoken. */
const SILENCE_STOP_MS = 5000;

function pickMime(): string {
  const options = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  return options.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";
}

/**
 * Microphone + MediaRecorder with a live level for the wave bars.
 * Silence is checked here (peak level under the threshold) so silent answers never reach speech to text.
 */
export function useRecorder() {
  const [mic, setMic] = useState<MicState>("checking");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<{ recorder: MediaRecorder; chunks: Blob[]; started: number; peak: number; spokeAt: number | null; quietSince: number | null; resolve: (r: Recording) => void; max: number } | null>(null);
  const raf = useRef<number | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMic("unsupported");
      return;
    }
    const perms = navigator.permissions as Permissions | undefined;
    if (!perms?.query) {
      setMic("prompt");
      return;
    }
    perms
      .query({ name: "microphone" as PermissionName })
      .then((status) => {
        setMic(status.state === "granted" ? "granted" : status.state === "denied" ? "denied" : "prompt");
        status.onchange = () => setMic(status.state === "granted" ? "granted" : status.state === "denied" ? "denied" : "prompt");
      })
      .catch(() => setMic("prompt"));
  }, []);

  const ensureStream = useCallback(async () => {
    if (stream.current && stream.current.active) return stream.current;
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      setMic("granted");
      return stream.current;
    } catch {
      setMic("denied");
      return null;
    }
  }, []);

  const cleanupTimers = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    if (tick.current) clearInterval(tick.current);
    raf.current = null;
    tick.current = null;
  };

  const stop = useCallback(() => {
    const r = rec.current;
    if (r && r.recorder.state !== "inactive") r.recorder.stop();
  }, []);

  /** Starts recording; resolves when it stops (button, max time, or 5 s of silence after speaking). */
  const start = useCallback(
    async (maxSeconds: number): Promise<Recording | null> => {
      const s = await ensureStream();
      if (!s) return null;
      const mimeType = pickMime();
      const recorder = new MediaRecorder(s, mimeType ? { mimeType } : undefined);
      const ctx = audioCtx.current ?? new AudioContext();
      audioCtx.current = ctx;
      if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      const source = ctx.createMediaStreamSource(s);
      source.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);

      return new Promise<Recording>((resolve) => {
        const chunks: Blob[] = [];
        rec.current = { recorder, chunks, started: performance.now(), peak: 0, spokeAt: null, quietSince: null, resolve, max: maxSeconds };
        recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        recorder.onstop = () => {
          cleanupTimers();
          source.disconnect();
          const r = rec.current!;
          const durationMs = Math.round(performance.now() - r.started);
          setRecording(false);
          setLevel(0);
          rec.current = null;
          resolve({ blob: new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" }), durationMs, silent: r.peak < SILENCE_LEVEL, mimeType: (recorder.mimeType || mimeType || "audio/webm").split(";")[0] });
        };
        const measure = () => {
          const r = rec.current;
          if (!r) return;
          analyser.getFloatTimeDomainData(buf);
          let sum = 0;
          for (const v of buf) sum += v * v;
          const rms = Math.sqrt(sum / buf.length);
          r.peak = Math.max(r.peak, rms);
          setLevel(Math.min(1, rms * 6));
          const now = performance.now();
          if (rms >= SILENCE_LEVEL) {
            r.spokeAt = r.spokeAt ?? now;
            r.quietSince = null;
          } else if (r.spokeAt !== null) {
            r.quietSince = r.quietSince ?? now;
            if (now - r.quietSince >= SILENCE_STOP_MS) return stop();
          }
          raf.current = requestAnimationFrame(measure);
        };
        recorder.start(250);
        setRecording(true);
        setSeconds(0);
        tick.current = setInterval(() => {
          const r = rec.current;
          if (!r) return;
          const sec = Math.floor((performance.now() - r.started) / 1000);
          setSeconds(sec);
          if (sec >= r.max) stop();
        }, 250);
        raf.current = requestAnimationFrame(measure);
      });
    },
    [ensureStream, stop],
  );

  useEffect(
    () => () => {
      cleanupTimers();
      stream.current?.getTracks().forEach((tr) => tr.stop());
      void audioCtx.current?.close().catch(() => undefined);
    },
    [],
  );

  return { mic, ensureStream, start, stop, recording, seconds, level };
}

/** Wave bars driven by the input level. */
export function levelBars(level: number, count = 24): number[] {
  return Array.from({ length: count }, (_, i) => Math.max(0.12, Math.min(1, level * (0.6 + 0.4 * Math.sin(i * 1.7 + level * 10)))));
}
