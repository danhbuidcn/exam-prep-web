"use client";

import { Flag } from "lucide-react";
import type { AttemptAnswers, TestSection } from "@exam-prep/shared";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { QuestionChips, sectionQuestions } from "./question-chips";

export type PartCount = { section: TestSection; done: number; total: number };

export function TakerFooter({
  locale,
  section,
  answers,
  answeredCount,
  total,
  flaggedCount,
  partCounts,
  partIndex,
  partName,
  goToPart,
  jump,
  jumpFlagged,
  onSeeAll,
}: {
  locale: Locale;
  section: TestSection;
  answers: AttemptAnswers;
  answeredCount: number;
  total: number;
  flaggedCount: number;
  partCounts: PartCount[];
  partIndex: number;
  partName: (s: TestSection) => string;
  goToPart: (index: number) => void;
  jump: (number: number) => void;
  jumpFlagged: () => void;
  onSeeAll: () => void;
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur">
      <div className="flex items-center gap-3 px-3 py-2 sm:px-6">
        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
          {answeredCount}/{total}
        </span>
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto scroll-fade-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <QuestionChips
            questions={sectionQuestions(section)}
            answers={answers}
            onPick={(q) => jump(q.number)}
            className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border text-sm tabular-nums"
            flaggedClassName="after:absolute after:-right-0.5 after:-top-0.5 after:size-2 after:rounded-full after:bg-warning"
          />
        </div>
        <button
          type="button"
          onClick={jumpFlagged}
          disabled={flaggedCount === 0}
          className="flex h-11 shrink-0 items-center gap-1 rounded-full border px-3 text-sm text-warning disabled:opacity-40"
        >
          <Flag className="size-4" aria-hidden />
          <span className="hidden sm:inline">{fill(tr("ieltsFlaggedBtn"), { n: flaggedCount })}</span>
          <span className="sm:hidden">{flaggedCount}</span>
        </button>
        <button type="button" onClick={onSeeAll} className="hidden h-11 shrink-0 rounded-full border px-3 text-sm sm:block">
          {tr("ieltsSeeAll")}
        </button>
      </div>
      {partCounts.length > 1 && (
        <div className="hidden gap-2 px-3 pb-2 sm:flex sm:px-6">
          {partCounts.map(({ section: sec, done, total: all }, i) => (
            <button
              key={sec.partNumber}
              type="button"
              onClick={() => goToPart(i)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs tabular-nums",
                i === partIndex ? "border-primary text-primary-text" : "text-muted-foreground",
              )}
            >
              {partName(sec)} · {done}/{all}
            </button>
          ))}
        </div>
      )}
    </footer>
  );
}
