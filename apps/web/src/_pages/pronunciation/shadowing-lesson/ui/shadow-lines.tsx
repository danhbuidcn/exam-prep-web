"use client";

import { Volume2 } from "lucide-react";
import { shadowLabel } from "@exam-prep/core/src/modules/shadowing/domain/score";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { bare, type Lesson } from "../model/player-types";
import type { useShadowPlayback } from "../model/use-shadow-playback";
import type { useShadowRecording } from "../model/use-shadow-recording";

export function ShadowLines({
  lines,
  playback,
  recording,
  mode,
  setMode,
  showTr,
  setLookup,
  locale,
}: {
  lines: Lesson["lines"];
  playback: ReturnType<typeof useShadowPlayback>;
  recording: ReturnType<typeof useShadowRecording>;
  mode: "listen" | "rec";
  setMode: (mode: "listen" | "rec") => void;
  showTr: boolean;
  setLookup: (word: string) => void;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const { at, word, playFrom, lineRefs } = playback;
  const { recorder, results } = recording;
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        const current = i === at;
        const result = results[i];
        const marks = current && result && !recorder.recording ? result.words : null;
        const label = result ? shadowLabel(result.pct) : null;
        return (
          <div
            key={i}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            aria-current={current ? "true" : undefined}
            onClick={() => {
              if (!current || mode === "listen") {
                setMode("listen");
                void playFrom(i);
              }
            }}
            className={cn(
              "flex cursor-pointer gap-3 rounded-2xl border-2 p-3 transition-colors",
              current ? "border-primary/70 bg-card" : "border-transparent hover:bg-muted/60",
              result && !current && "opacity-80",
            )}
          >
            <span className={cn("w-5 shrink-0 pt-1 text-right text-sm tabular-nums text-muted-foreground", current && "text-primary-text")}>
              {current ? <Volume2 className="ml-auto size-4" aria-hidden /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn("leading-relaxed", current ? "text-xl font-semibold" : "text-[17px]")}>
                {line.text
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((w, k) => {
                    const mark = marks?.[k]?.mark;
                    return (
                      <span key={k}>
                        <button
                          type="button"
                          onClick={(e) => {
                            if (!current) return;
                            e.stopPropagation();
                            if (bare(w)) setLookup(bare(w));
                          }}
                          className={cn(
                            "rounded px-0.5",
                            current && word === k && "bg-hl-yellow text-foreground",
                            mark === "ok" && "bg-success/15 text-success",
                            mark === "bad" && "bg-destructive/15 text-destructive",
                            mark === "miss" && "text-muted-foreground line-through",
                          )}
                        >
                          {w}
                        </button>{" "}
                      </span>
                    );
                  })}
              </p>
              {showTr && line.vi && <p className="mt-1 text-sm text-muted-foreground">{line.vi}</p>}
              {current && result && label && !recorder.recording && (
                <div className="mt-2 space-y-1.5 border-t pt-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-sm font-semibold",
                        label === "good"
                          ? "bg-success/15 text-success"
                          : label === "fair"
                            ? "bg-warning/15 text-warning"
                            : "bg-destructive/15 text-destructive",
                      )}
                    >
                      {tr(`shadowing.${label}`)} · {result.pct}%
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <i className="size-2.5 rounded-sm bg-success" />
                      {tr("shadowing.legendOk")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <i className="size-2.5 rounded-sm bg-destructive" />
                      {tr("shadowing.legendBad")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <i className="size-2.5 rounded-sm bg-muted-foreground" />
                      {tr("shadowing.legendMiss")}
                    </span>
                  </div>
                  <p className="text-sm">
                    {tr("shadowing.youSaid")} <b>{result.said}</b>
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
