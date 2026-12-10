"use client";

import { Clock, Highlighter, NotebookPen } from "lucide-react";
import type { TestSection } from "@exam-prep/shared";
import { Button, TakeHeader } from "@/shared/ui";
import { clock, cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Attempt, ExamInfo } from "../model/use-attempt";

export type TakerHeaderProps = {
  locale: Locale;
  title: string;
  exam?: ExamInfo;
  roadNode: string | null;
  attempt: Attempt;
  sections: TestSection[];
  partIndex: number;
  partName: (s: TestSection) => string;
  goToPart: (index: number) => void;
  highlightOn: boolean;
  toggleHighlight: () => void;
  answeredCount: number;
  total: number;
  submitLabel: string;
  onExit: () => void;
  onNotes: () => void;
  onSubmit: () => void;
};

const timerTone = (remaining: number | null) =>
  remaining === null ? "" : remaining <= 60 ? "text-destructive" : remaining <= 300 ? "text-warning" : "";

export function TakerHeader(props: TakerHeaderProps) {
  const { locale, title, exam, roadNode, attempt, sections, partIndex, partName, goToPart, answeredCount, total } = props;
  const tr = (key: string) => t(locale, key);
  const { remaining, elapsed, saveFailed, timeUp, skill } = attempt;
  return (
    <TakeHeader
      tone={exam ? "exam" : "default"}
      exit={{ label: roadNode ? tr("road.exit") : tr("ieltsExit"), onClick: props.onExit }}
      title={title}
      titleClassName="hidden max-w-48 2xl:block"
      surfaceClassName="bg-background/95 backdrop-blur"
      alert={
        saveFailed || timeUp ? (
          <p role="alert" className="bg-warning/15 px-4 py-2 text-center text-sm">
            {tr(timeUp ? "ieltsTimeUp" : "ieltsSaveFailed")}
          </p>
        ) : null
      }
    >
      {exam && (
        <span className="hidden items-center gap-2 text-sm sm:flex">
          <span className="font-semibold">{fill(tr("examPhase"), { k: exam.number, n: exam.count })}</span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide">{tr("examBadge")}</span>
        </span>
      )}
      <nav
        className="flex min-w-0 flex-1 gap-1 overflow-x-auto scroll-fade-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={title}
      >
        {sections.map((s, i) => (
          <button
            key={s.partNumber}
            type="button"
            onClick={() => goToPart(i)}
            aria-current={i === partIndex}
            className={cn(
              "flex h-10 shrink-0 items-baseline gap-2 rounded-full border px-3 pt-2 text-sm font-semibold sm:px-4",
              exam
                ? i === partIndex
                  ? "border-white/40 bg-white/15 text-exam-foreground"
                  : "border-transparent text-exam-foreground/70"
                : i === partIndex
                  ? "border-primary bg-primary/10 text-primary-text"
                  : "border-transparent text-primary-text/80",
            )}
          >
            {partName(s)}
            <span className="hidden text-xs font-normal text-muted-foreground lg:inline">
              {fill(tr("ieltsQuestionRange"), { from: s.questionFrom, to: s.questionTo })}
            </span>
          </button>
        ))}
      </nav>
      {skill === "reading" && (
        <button
          type="button"
          onClick={props.toggleHighlight}
          aria-pressed={props.highlightOn}
          className={cn(
            "hidden h-10 items-center gap-1 rounded-full border px-3 text-sm md:flex",
            props.highlightOn ? "border-primary bg-primary/10 text-primary-text" : exam ? "border-white/30" : "border-border",
          )}
        >
          <Highlighter className="size-4" aria-hidden />
          {tr("ieltsHighlight")}
        </button>
      )}
      {!exam && (
        <button
          type="button"
          onClick={props.onNotes}
          className="hidden h-10 items-center gap-1 rounded-full border border-border px-3 text-sm md:flex"
        >
          <NotebookPen className="size-4" aria-hidden />
          {tr("ieltsNotes")}
        </button>
      )}
      <span
        className={cn("flex items-center gap-1 text-lg font-semibold tabular-nums", timerTone(remaining))}
        aria-live="off"
        suppressHydrationWarning
      >
        <Clock className="size-4" aria-hidden />
        {clock(remaining ?? elapsed)}
      </span>
      <span className={cn("hidden text-sm tabular-nums sm:inline", exam ? "text-exam-foreground/80" : "text-muted-foreground")}>
        {answeredCount}/{total}
      </span>
      <Button onClick={props.onSubmit} disabled={attempt.pending}>
        {props.submitLabel}
      </Button>
    </TakeHeader>
  );
}
