"use client";

import Link from "next/link";
import { RoadFinish } from "@/entities/learning-road";
import { Button, TAKE_COLUMN, TAKE_STAGE } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { DictationMode } from "@/features/dictation";
import type { DictationLesson, Summary } from "../model/dictation-types";
import type { DictationRun } from "../model/use-dictation-run";

export function DictationSummary({
  d,
  summary,
  saveWrong,
  lesson,
  mode,
  roadNode,
  header,
  locale,
}: {
  d: DictationRun;
  summary: Summary;
  saveWrong: () => void;
  lesson: DictationLesson;
  mode: DictationMode;
  roadNode: string | null;
  header: React.ReactNode;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const { title, savedWrong, pending, redo } = d;
  const stats: [string, string][] = [
    [`${summary.accuracy === null ? 0 : Math.round(summary.accuracy)}%`, tr("dictation.accuracy")],
    [String(summary.hints), tr("dictation.hintsUsed")],
    [`+${summary.xp}`, tr("dictation.xp")],
  ];
  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <main className={TAKE_STAGE}>
        <section className={cn(TAKE_COLUMN, "h-fit space-y-5 rounded-3xl border bg-card p-4 text-center sm:p-6")}>
          <h1 className="text-xl font-bold sm:text-2xl">{fill(tr("dictation.summary"), { title })}</h1>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map(([value, label]) => (
              <div key={label} className="rounded-xl bg-muted px-2 py-3">
                <b className="block text-lg tabular-nums sm:text-2xl">{value}</b>
                <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
              </div>
            ))}
          </div>
          {summary.wrongWords.length ? (
            <div className="space-y-2">
              <p className="font-semibold">{tr("dictation.wrongWords")}</p>
              <p className="break-words">{summary.wrongWords.join(", ")}</p>
              <Button variant="card" className="h-11 w-full" disabled={savedWrong || pending} onClick={saveWrong}>
                {tr(savedWrong ? "dictation.savedWrong" : "dictation.saveWrong")}
              </Button>
            </div>
          ) : (
            <p>{tr("dictation.noWrong")}</p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="card" size="form" disabled={pending} onClick={redo}>
              {tr("dictation.redo")}
            </Button>
            {lesson.nextId && !roadNode && (
              <Button
                size="form"
                className="font-bold"
                nativeButton={false}
                render={<Link href={`/ielts/dictation/${lesson.nextId}?mode=${mode}`} />}
              >
                {tr("dictation.nextLesson")}
              </Button>
            )}
          </div>
          {roadNode && <RoadFinish node={roadNode} locale={locale} title={title} className="border-t pt-4" />}
        </section>
      </main>
    </div>
  );
}
