"use client";

import { Volume2 } from "lucide-react";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

export function PlayButton({
  url,
  label,
  big,
  locale,
  onPlay,
}: {
  url: string | null;
  label: string;
  big?: boolean;
  locale: Locale;
  onPlay: (url: string | null, rate?: number) => void;
}) {
  if (!url) return null;
  return (
    <span className="pn-plays">
      <button
        type="button"
        className={cn("pn-play", !big && "sm")}
        onClick={() => onPlay(url)}
        aria-label={fill(t(locale, "pronunciation.listen"), { w: label })}
      >
        <Volume2 className={big ? "size-8" : "size-[22px]"} aria-hidden />
      </button>
    </span>
  );
}
