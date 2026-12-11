"use client";

import { TAKE_COLUMN, TAKE_STAGE } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { DictationMode } from "@/features/dictation";
import type { DictationLesson } from "../model/dictation-types";
import { useDictationRun } from "../model/use-dictation-run";
import { useDictationHelp } from "../model/use-dictation-help";
import { useDictationKeys } from "../model/use-dictation-keys";
import { DictationHeader } from "./dictation-header";
import { DictationSummary } from "./dictation-summary";
import { PlayerBar } from "./player-bar";
import { SentenceBoxes } from "./sentence-boxes";
import { CheckPanel } from "./check-panel";

export type { DictationLesson } from "../model/dictation-types";

export function DictationRunner({
  lesson,
  attempt,
  mode,
  locale,
  roadNode = null,
}: {
  lesson: DictationLesson;
  attempt: { id: string; index: number } | null;
  mode: DictationMode;
  locale: Locale;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const d = useDictationRun({ lesson, attempt, mode, locale });
  const { hint, reveal, saveWrong } = useDictationHelp(d, locale);
  useDictationKeys(d);
  const header = <DictationHeader d={d} lesson={lesson} mode={mode} roadNode={roadNode} locale={locale} />;

  if (d.summary)
    return (
      <DictationSummary
        d={d}
        summary={d.summary}
        saveWrong={saveWrong}
        lesson={lesson}
        mode={mode}
        roadNode={roadNode}
        header={header}
        locale={locale}
      />
    );

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <main className={TAKE_STAGE}>
        <section className={cn(TAKE_COLUMN, "h-fit space-y-4 rounded-3xl border bg-card p-4 sm:p-6")}>
          <PlayerBar d={d} reveal={reveal} locale={locale} />
          <SentenceBoxes d={d} locale={locale} />
          <CheckPanel d={d} hint={hint} locale={locale} />
          <p className="hidden text-center text-xs text-muted-foreground md:block">{tr("dictation.keys")}</p>
        </section>
      </main>
    </div>
  );
}
