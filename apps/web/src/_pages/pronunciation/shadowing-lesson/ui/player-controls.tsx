"use client";

import { ChevronLeft, ChevronRight, Mic, Pause, Play, Repeat } from "lucide-react";
import { Segmented } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { useShadowPlayback } from "../model/use-shadow-playback";
import type { useShadowRecording } from "../model/use-shadow-recording";

export function PlayerControls({
  playback,
  recording,
  mode,
  setMode,
  switchMode,
  hint,
  total,
  locale,
}: {
  playback: ReturnType<typeof useShadowPlayback>;
  recording: ReturnType<typeof useShadowRecording>;
  mode: "listen" | "rec";
  setMode: (mode: "listen" | "rec") => void;
  switchMode: (mode: "listen" | "rec") => void;
  hint: string;
  total: number;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const { at, playing, halt, playFrom, go } = playback;
  const { recorder, scoring, record } = recording;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2">
        <Segmented
          label={tr("shadowing.mode")}
          value={mode}
          options={[
            ["rec", tr("shadowing.modeRec")],
            ["listen", tr("shadowing.modeListen")],
          ]}
          onChange={switchMode}
        />
        <div className="flex items-center gap-3 sm:gap-5">
          <IconButton
            label={tr("shadowing.replay")}
            onClick={() => {
              setMode("listen");
              void playFrom(at);
            }}
          >
            <Repeat className="size-5" aria-hidden />
          </IconButton>
          <IconButton label={tr("shadowing.prev")} onClick={() => go(at - 1)} disabled={at === 0}>
            <ChevronLeft className="size-5" aria-hidden />
          </IconButton>
          {mode === "rec" ? (
            <button
              type="button"
              onClick={record}
              disabled={scoring}
              aria-label={tr(recorder.recording ? "shadowing.stopRec" : "shadowing.record")}
              className={cn(
                "flex size-16 items-center justify-center rounded-full border-2 border-destructive text-destructive transition-colors disabled:opacity-60",
                recorder.recording && "bg-destructive text-white",
              )}
            >
              {recorder.recording ? <span className="size-5 rounded-sm bg-white" /> : <Mic className="size-7" aria-hidden />}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (playing ? halt() : playFrom(at))}
              aria-label={tr(playing ? "shadowing.pause" : "shadowing.play")}
              className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              {playing ? <Pause className="size-7" aria-hidden /> : <Play className="size-7 translate-x-0.5" aria-hidden />}
            </button>
          )}
          <IconButton label={tr("shadowing.next")} onClick={() => go(at + 1)} disabled={at >= total - 1}>
            <ChevronRight className="size-5" aria-hidden />
          </IconButton>
          <span className="size-11" aria-hidden />
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {hint}
        </p>
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted disabled:opacity-40"
    >
      {children}
    </button>
  );
}
