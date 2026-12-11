"use client";

import { useEffect, useRef } from "react";
import type { DictationRun } from "./use-dictation-run";

export function useDictationKeys(d: DictationRun) {
  const { player, summary, savePosition } = d;
  const checkRef = useRef(d.check);
  checkRef.current = d.check;
  const backRef = useRef(d.back);
  backRef.current = d.back;

  useEffect(() => {
    if (summary) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") void savePosition();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [savePosition, summary]);

  useEffect(() => {
    if (summary) return;
    let ctrlAlone = false;
    const down = (e: KeyboardEvent) => {
      ctrlAlone = e.key === "Control" && !e.repeat ? true : e.key === "Control" ? ctrlAlone : false;
      if (e.altKey && e.code === "KeyK") {
        e.preventDefault();
        if (player.playing) player.stop();
        else void player.play();
      }
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        backRef.current();
      }
      if (e.key === "Enter" && !(e.target instanceof Element && e.target.closest("input, textarea, button, a, [role=dialog]")))
        checkRef.current();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "Control" && ctrlAlone) void player.play();
      ctrlAlone = false;
    };
    const reset = () => (ctrlAlone = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerdown", reset);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerdown", reset);
    };
  }, [player, summary]);
}
