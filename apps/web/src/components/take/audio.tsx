"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const AUDIO_RATES = [0.5, 0.75, 1, 1.25];
const RATE_KEY = "audio:rate";

/** The speaking speed the learner picked last (browser only); 1 when nothing is stored. */
export function storedRate(): number {
  try {
    const rate = Number(localStorage.getItem(RATE_KEY));
    return rate >= 0.25 && rate <= 2 ? rate : 1;
  } catch {
    return 1;
  }
}

/** Speaking speed shared by every listening exercise: remembered across steps, lessons and visits. */
export function useAudioRate() {
  const [rate, setRate] = useState(1);
  useEffect(() => setRate(storedRate()), []);
  const update = useCallback((next: number) => {
    setRate(next);
    try {
      localStorage.setItem(RATE_KEY, String(next));
    } catch {}
  }, []);
  return [rate, update] as const;
}

/** Calls `replay` when Ctrl is pressed and released alone (any other key in between cancels it). Typing is not touched. */
export function useCtrlReplay(replay: () => void, enabled = true) {
  const replayRef = useRef(replay);
  replayRef.current = replay;
  useEffect(() => {
    if (!enabled) return;
    let ctrlAlone = false;
    const down = (e: KeyboardEvent) => {
      if (e.key === "Control") ctrlAlone = e.repeat ? ctrlAlone : true;
      else ctrlAlone = false;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "Control" && ctrlAlone) replayRef.current();
      ctrlAlone = false;
    };
    const reset = () => (ctrlAlone = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", reset);
    window.addEventListener("pointerdown", reset);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
      window.removeEventListener("pointerdown", reset);
    };
  }, [enabled]);
}

/** Speaking speed buttons (0.5× … 1.25×). */
export function SpeedPicker({ locale, rate, onChange }: { locale: Locale; rate: number; onChange: (rate: number) => void }) {
  return (
    <div role="group" aria-label={t(locale, "audio.speed")} className="flex gap-1">
      {AUDIO_RATES.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === rate}
          onClick={() => onChange(value)}
          className={cn("min-h-11 min-w-11 rounded-xl border px-2.5 text-sm font-semibold tabular-nums hover:bg-muted", value === rate ? "border-primary bg-primary/10" : "bg-card")}
        >
          {value}×
        </button>
      ))}
    </div>
  );
}

/** One "Listen" row for exercises that play a sound: Listen button, speed, Ctrl hint. `onPlay` gets the chosen speed. */
export function AudioBar({ locale, onPlay, label, className }: { locale: Locale; onPlay: (rate: number) => void; label?: string; className?: string }) {
  const [rate, setRate] = useAudioRate();
  const root = useRef<HTMLDivElement>(null);
  const play = useCallback(() => onPlay(rate), [onPlay, rate]);
  // Steps that were already visited stay mounted but hidden: only the visible bar answers Ctrl.
  useCtrlReplay(() => {
    if (!root.current?.closest("[hidden]")) play();
  });
  return (
    <div ref={root} className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button variant="card" className="h-12 rounded-2xl px-5" onClick={play}>
        <Play className="size-4" aria-hidden />
        {label ?? t(locale, "audio.listen")}
      </Button>
      <SpeedPicker locale={locale} rate={rate} onChange={setRate} />
      <span className="text-sm text-muted-foreground max-md:hidden">{t(locale, "audio.replayHint")}</span>
    </div>
  );
}
