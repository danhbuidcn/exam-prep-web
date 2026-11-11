"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ReplaySetting = "0" | "1" | "2" | "3" | "inf";
export type GapSetting = "0.5" | "1" | "2" | "3";
export type PlayerSettings = { replay: ReplaySetting; gap: GapSetting };

const STORAGE_KEY = "dictation:settings";
const DEFAULT_SETTINGS: PlayerSettings = { replay: "0", gap: "0.5" };

/** Auto-replay settings live in the browser only (spec F7 ⚙). */
export function usePlayerSettings() {
  const [settings, setSettings] = useState<PlayerSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<PlayerSettings> | null;
      if (saved) setSettings({ ...DEFAULT_SETTINGS, ...saved });
    } catch {}
  }, []);
  const update = useCallback((patch: Partial<PlayerSettings>) => {
    setSettings((cur) => {
      const next = { ...cur, ...patch };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  return [settings, update] as const;
}

/** Waits up to 1.5 s for the browser to load its voices. */
function englishVoice(synth: SpeechSynthesis): Promise<SpeechSynthesisVoice | null | undefined> {
  const pick = () => {
    const voices = synth.getVoices();
    if (!voices.length) return undefined;
    return voices.find((v) => v.lang.replace("_", "-") === "en-GB") ?? voices.find((v) => v.lang.startsWith("en")) ?? null;
  };
  const now = pick();
  if (now !== undefined) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener("voiceschanged", done);
      clearTimeout(timer);
      resolve(pick());
    };
    const timer = setTimeout(done, 1500);
    synth.addEventListener("voiceschanged", done);
  });
}

/**
 * Reads one sentence with the browser voice (no audio files yet), like the test narrator.
 * After it ends it plays again per the auto-replay settings. `error` = speech is missing or failed.
 */
export function useSentencePlayer(text: string, rate: number, settings: PlayerSettings) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const token = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const left = useRef(0);

  const stop = useCallback(() => {
    token.current += 1;
    if (timer.current) clearTimeout(timer.current);
    left.current = 0;
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setPlaying(false);
  }, []);

  const play = useCallback(async () => {
    stop();
    const run = token.current;
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return setError(true);
    setPlaying(true);
    const voice = await englishVoice(synth);
    if (token.current !== run) return;
    if (voice === undefined) {
      setPlaying(false);
      return setError(true);
    }
    setError(false);
    left.current = settings.replay === "inf" ? Infinity : Number(settings.replay);
    const once = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-GB";
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.onend = () => {
        if (token.current !== run) return;
        if (left.current > 0) {
          left.current -= 1;
          timer.current = setTimeout(once, Number(settings.gap) * 1000);
        } else setPlaying(false);
      };
      utterance.onerror = (e) => {
        if (token.current !== run || e.error === "interrupted" || e.error === "canceled") return;
        setPlaying(false);
        setError(true);
      };
      synth.speak(utterance);
    };
    once();
  }, [rate, settings.gap, settings.replay, stop, text]);

  /** Typing cancels the remaining auto replays; the current play finishes. */
  const cancelReplays = useCallback(() => {
    left.current = 0;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      setPlaying(false);
    }
  }, []);

  // New sentence or leaving the page: silence.
  useEffect(() => stop, [text, stop]);

  return { playing, error, play, stop, cancelReplays };
}
