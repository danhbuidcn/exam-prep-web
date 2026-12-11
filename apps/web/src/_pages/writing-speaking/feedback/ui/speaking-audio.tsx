"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { writingSpeakingApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { chip } from "@/features/writing-speaking";

export function SpeedBar({ wpm, locale }: { wpm: number; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const pct = (v: number) => ((Math.min(200, Math.max(60, v)) - 60) / 140) * 100;
  const zone = wpm < 120 ? "slow" : wpm > 150 ? "fast" : "ideal";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">
          {tr("writingSpeaking.speed")}: {fill(tr("writingSpeaking.wpm"), { n: wpm })}
        </span>
        <span className={cn(chip, zone === "ideal" ? "border-success/40 text-success" : "border-warning/40 text-warning")}>
          {tr(`writingSpeaking.zone.${zone}`)}
        </span>
      </div>
      <div className="relative h-2.5 rounded-full bg-muted">
        <span
          className="absolute inset-y-0 rounded-full bg-success/30"
          style={{ left: `${pct(120)}%`, width: `${pct(150) - pct(120)}%` }}
        />
        <span
          className="absolute -top-1 size-4.5 -translate-x-1/2 rounded-full border-2 border-card bg-primary"
          style={{ left: `${pct(wpm)}%` }}
          aria-hidden
        />
      </div>
      <div className="flex justify-between text-[11px] text-muted-foreground">
        <span>60</span>
        <span>120</span>
        <span>150</span>
        <span>200</span>
      </div>
    </div>
  );
}

export function PlayButton({ attemptId, index, locale }: { attemptId: string; index: number; locale: Locale }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      aria-label={t(locale, "writingSpeaking.listen")}
      disabled={busy}
      className="grid size-8 shrink-0 place-items-center rounded-full border hover:bg-muted"
      onClick={async () => {
        setBusy(true);
        try {
          const { url } = await writingSpeakingApiAction<{ url: string }>("GET", `/ielts/speaking/attempts/${attemptId}/audio/${index}`);
          await new Audio(url).play();
        } catch {
          toast.error(t(locale, "writingSpeaking.checkFailed"));
        } finally {
          setBusy(false);
        }
      }}
    >
      <Play className="size-3.5" aria-hidden />
    </button>
  );
}
