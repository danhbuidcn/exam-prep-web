"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";

export type DictationMode = "full" | "blanks";

/** One row of GET /ielts/dictation. */
export type DictationListItem = {
  id: string;
  title: string;
  titleVi: string | null;
  cefr: string | null;
  topic: string | null;
  sentences: number;
  seconds: number;
  open: { mode: DictationMode; done: number } | null;
  lastAccuracy: number | null;
};

export const lessonTitle = (it: { title: string; titleVi: string | null }, locale: Locale) => (locale === "vi" && it.titleVi ? it.titleVi : it.title);

const duration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Lesson card: name, level, size, progress, last score, mode choice and Start / Continue. */
export function LessonCard({ item, locale }: { item: DictationListItem; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [mode, setMode] = useState<DictationMode>(item.open?.mode ?? "full");
  const done = item.open ? item.open.done : item.lastAccuracy !== null ? item.sentences : 0;
  const resume = item.open?.mode === mode;
  const title = lessonTitle(item, locale);

  return (
    <article className="flex min-w-0 flex-col gap-2 rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 truncate font-semibold">{title}</h2>
        {item.cefr && <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-text">{item.cefr}</span>}
      </div>
      <p className="text-sm text-muted-foreground">
        {[fill(tr("dictation.sentences"), { n: item.sentences }), duration(item.seconds), item.topic ? tr(`topic.${item.topic}`) : null].filter(Boolean).join(" · ")}
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((100 * done) / Math.max(1, item.sentences))}%` }} />
      </div>
      <p className="text-sm text-muted-foreground">
        {fill(tr("dictation.progress"), { x: done, n: item.sentences })}
        {item.lastAccuracy !== null && ` · ${fill(tr("dictation.lastScore"), { p: Math.round(item.lastAccuracy) })}`}
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label={tr("dictation.mode")}
          value={mode}
          options={[["full", tr("dictation.modeFull")], ["blanks", tr("dictation.modeBlanks")]]}
          onChange={setMode}
        />
        <Button
          nativeButton={false}
          render={<Link href={`/ielts/dictation/${item.id}?mode=${mode}`} />}
          variant={resume ? "default" : "card"}
          className="h-10 px-4 font-semibold max-md:h-11"
          aria-label={`${tr(resume ? "dictation.resume" : "dictation.start")} · ${title}`}
        >
          {tr(resume ? "dictation.resume" : "dictation.start")}
        </Button>
      </div>
    </article>
  );
}
