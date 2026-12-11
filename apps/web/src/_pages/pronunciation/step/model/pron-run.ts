"use client";

import { useCallback, useEffect, useRef } from "react";
import type { PronAnswer } from "@exam-prep/core";
import { storedRate, useCtrlReplay } from "@/shared/ui";
import { answerPronAction } from "../api/pronunciation-step-actions";

const clips = new Map<string, HTMLAudioElement>();

function clip(url: string): HTMLAudioElement {
  let el = clips.get(url);
  if (!el) {
    el = new Audio();
    el.preload = "auto";
    el.src = url;
    clips.set(url, el);
  }
  return el;
}

export function preloadAudio(urls: (string | null | undefined)[]) {
  for (const url of urls) if (url) clip(url).load();
}

export function usePlayer() {
  const current = useRef<HTMLAudioElement | null>(null);
  const last = useRef<{ url: string; rate?: number } | null>(null);
  useEffect(() => () => current.current?.pause(), []);
  const play = useCallback((url: string | null, rate?: number) => {
    if (!url) return;
    last.current = { url, rate };
    current.current?.pause();
    const el = clip(url);
    current.current = el;
    el.currentTime = 0;
    el.playbackRate = rate ?? storedRate();
    void el.play().catch(() => undefined);
  }, []);
  useCtrlReplay(() => last.current && play(last.current.url, last.current.rate));
  return play;
}

export function useAnswerQueue() {
  const pending = useRef<Promise<unknown>[]>([]);
  const send = useCallback((id: string, index: number, value: PronAnswer) => {
    const once = () => answerPronAction(id, index, value);
    pending.current.push(once().then((out) => (out.ok ? out : once())));
  }, []);
  const settled = useCallback(async () => {
    const all = pending.current;
    pending.current = [];
    await Promise.allSettled(all);
  }, []);
  return { send, settled };
}
