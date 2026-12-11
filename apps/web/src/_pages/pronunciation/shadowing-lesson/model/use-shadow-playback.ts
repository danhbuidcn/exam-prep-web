"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalState } from "@/features/shadowing";
import { DEFAULT_OPTIONS, type Lesson, type Note, type Options } from "./player-types";

export function useShadowPlayback(lines: Lesson["lines"]) {
  const total = lines.length;
  const [stored, setOptions] = useLocalState<Options>("shadowing:options", DEFAULT_OPTIONS);
  const opts = { ...DEFAULT_OPTIONS, ...stored };
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [word, setWord] = useState(-1);
  const [waitNote, setWaitNote] = useState<"hand" | number | null>(null);
  const [ended, setEnded] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = useRef<number | null>(null);
  const loadedUrl = useRef<string | null>(null);
  const durations = useRef<Record<number, number>>({});
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const halt = useCallback(() => {
    run.current += 1;
    if (timer.current) clearTimeout(timer.current);
    if (tick.current) cancelAnimationFrame(tick.current);
    audio.current?.pause();
    try {
      window.speechSynthesis?.cancel();
    } catch {}
    setPlaying(false);
    setWord(-1);
    setWaitNote(null);
  }, []);

  useEffect(() => halt, [halt]);

  useEffect(() => {
    lineRefs.current[at]?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [at]);

  const playOnce = useCallback(
    (i: number, token: number): Promise<boolean> =>
      new Promise((resolve) => {
        const line = lines[i];
        const words = line.text.split(/\s+/).filter(Boolean).length;
        const rate = optsRef.current.speed;
        if (line.audioUrl) {
          if (!audio.current) audio.current = new Audio();
          const el = audio.current;
          const clip = line.start !== undefined && line.end !== undefined ? { start: line.start, end: line.end } : null;
          if (loadedUrl.current !== line.audioUrl) {
            el.src = line.audioUrl;
            loadedUrl.current = line.audioUrl;
          }
          el.currentTime = clip?.start ?? 0;
          el.playbackRate = rate;
          const follow = () => {
            if (run.current !== token) return;
            if (clip && el.currentTime >= clip.end) {
              el.pause();
              return resolve(true);
            }
            const length = clip ? clip.end - clip.start : el.duration;
            if (length) setWord(Math.min(words - 1, Math.floor(((el.currentTime - (clip?.start ?? 0)) / length) * words)));
            tick.current = requestAnimationFrame(follow);
          };
          el.onloadedmetadata = () => {
            if (!clip && el.duration && Number.isFinite(el.duration)) durations.current[i] = el.duration;
          };
          el.onended = () => resolve(run.current === token);
          el.onerror = () => resolve(false);
          el.play()
            .then(() => (tick.current = requestAnimationFrame(follow)))
            .catch(() => resolve(false));
          return;
        }
        if (typeof window === "undefined" || !window.speechSynthesis) return resolve(false);
        const u = new SpeechSynthesisUtterance(line.text);
        u.lang = "en-GB";
        u.rate = rate;
        u.onboundary = (e) => {
          if (run.current === token) setWord(line.text.slice(0, e.charIndex).split(/\s+/).filter(Boolean).length);
        };
        u.onend = () => resolve(run.current === token);
        u.onerror = () => resolve(false);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }),
    [lines],
  );

  const playFrom = useCallback(
    async (i: number) => {
      halt();
      const token = run.current;
      setNote(null);
      setEnded(false);
      setAt(i);
      setPlaying(true);
      for (let k = 0; k < optsRef.current.rep; k++) {
        const ok = await playOnce(i, token);
        if (run.current !== token) return;
        if (!ok) {
          setPlaying(false);
          setNote("audioFailed");
          return;
        }
      }
      setPlaying(false);
      setWord(-1);
      const wait = optsRef.current.wait;
      if (wait === "hand") return setWaitNote("hand");
      const isLast = i >= total - 1;
      const advance = () => {
        if (run.current !== token) return;
        setWaitNote(null);
        if (isLast) setEnded(true);
        else void playFrom(i + 1);
      };
      if (wait === "off") {
        if (isLast) setEnded(true);
        return;
      }
      setWaitNote(Number(wait));
      timer.current = setTimeout(advance, Number(wait) * 1000);
    },
    [halt, playOnce, total],
  );

  const go = (i: number) => {
    halt();
    setNote(null);
    setEnded(false);
    setAt(Math.max(0, Math.min(total - 1, i)));
  };

  return { opts, setOptions, at, playing, word, waitNote, ended, note, setNote, durations, lineRefs, halt, playFrom, go };
}
