"use client";

import { SpeedPicker, TakeHeader } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { PronLessonRun } from "../model/use-pron-lesson";

export function PronHeader({ lesson, roadNode, locale }: { lesson: PronLessonRun; roadNode: string | null; locale: Locale }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const { exitHref, title, label, bar, audioRate, setAudioRate } = lesson;
  return (
    <TakeHeader
      exit={{ label: roadNode ? tr("road.exit") : tr("pronunciation.exit"), href: exitHref }}
      title={title}
      titleClassName="truncate"
      below={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-3 py-2 sm:px-6">
          <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground" data-testid="pn-progress">
            {label}
          </span>
          <span
            className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(bar * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
          >
            <i className="block h-full rounded-full bg-[var(--pron)] transition-[width]" style={{ width: `${bar * 100}%` }} />
          </span>
          <SpeedPicker locale={locale} rate={audioRate} onChange={setAudioRate} />
        </div>
      }
    />
  );
}
