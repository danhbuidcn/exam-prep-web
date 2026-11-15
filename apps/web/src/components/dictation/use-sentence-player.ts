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

/**
 * Plays one sentence's audio file from the server (C1: the browser never needs the text).
 * After it ends it plays again per the auto-replay settings. `error` = no file, or it failed to load/play.
 */
export function useSentencePlayer(audioUrl: string | null, rate: number, settings: PlayerSettings) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const token = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const left = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    token.current += 1;
    if (timer.current) clearTimeout(timer.current);
    left.current = 0;
    audio.current?.pause();
    setPlaying(false);
  }, []);

  const play = useCallback(async () => {
    stop();
    const run = token.current;
    if (!audioUrl || typeof Audio === "undefined") return setError(true);
    if (!audio.current || audio.current.dataset.src !== audioUrl) {
      audio.current?.pause();
      audio.current = new Audio(audioUrl);
      audio.current.dataset.src = audioUrl;
      audio.current.preload = "auto";
    }
    const el = audio.current;
    el.playbackRate = rate;
    el.preservesPitch = true;
    left.current = settings.replay === "inf" ? Infinity : Number(settings.replay);
    const fail = () => {
      if (token.current !== run) return;
      setPlaying(false);
      setError(true);
    };
    el.onended = () => {
      if (token.current !== run) return;
      if (left.current > 0) {
        left.current -= 1;
        timer.current = setTimeout(() => {
          if (token.current !== run) return;
          el.currentTime = 0;
          el.play().catch(fail);
        }, Number(settings.gap) * 1000);
      } else setPlaying(false);
    };
    el.onerror = fail;
    setError(false);
    setPlaying(true);
    el.currentTime = 0;
    try {
      await el.play();
    } catch (e) {
      // A newer play/stop interrupted it (AbortError), or the browser wants a click first (NotAllowedError): not broken.
      if (token.current !== run) return;
      if (e instanceof DOMException && (e.name === "AbortError" || e.name === "NotAllowedError")) setPlaying(false);
      else fail();
    }
  }, [audioUrl, rate, settings.gap, settings.replay, stop]);

  // The speed picker applies to the sound already playing.
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate]);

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
  useEffect(() => stop, [audioUrl, stop]);

  return { playing, error, play, stop, cancelReplays };
}
