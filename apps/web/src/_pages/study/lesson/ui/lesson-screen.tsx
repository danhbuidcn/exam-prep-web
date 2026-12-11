"use client";

import { useCallback, useState } from "react";
import { Sparkles } from "lucide-react";
import type { Lesson, LessonStep } from "@exam-prep/core/src/modules/lesson/domain/types";
import { flattenSteps, isExercise } from "@exam-prep/core/src/modules/lesson/domain/catalog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { ExerciseBlock } from "./exercise-block";
import { Outline } from "./outline";
import { RichText } from "./rich-text";
import { LessonSummary, chipBase, chipPrimary } from "./lesson-summary";
import { useLessonRun } from "../model/use-lesson-run";
import { LessonHeader } from "./lesson-header";
import { TAKE_COLUMN } from "@/shared/ui";

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-text">
        <Sparkles className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 max-w-full flex-1 rounded-2xl rounded-tl-sm border bg-card px-4 py-3 text-[15px] leading-relaxed [overflow-wrap:anywhere]">
        {children}
      </div>
    </div>
  );
}

export function LessonScreen({
  lesson,
  locale,
  nextCode,
  practiceHref,
}: {
  lesson: Lesson;
  locale: Locale;
  nextCode: string | null;
  practiceHref: string;
}) {
  const tr = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const text = t(locale, key);
      return vars ? fill(text, vars) : text;
    },
    [locale],
  );
  const steps = flattenSteps(lesson);
  const n = steps.length;
  const exercises = steps.filter((s) => isExercise(s.step));
  const [outlineOpen, setOutlineOpen] = useState(false);
  const { p, ready, saveFailed, finishError, bottom, atSummary, cur, part, curDone, advance, resolve, more } = useLessonRun(lesson);

  const firstTry = exercises.filter((e) => p.answers[e.index]?.state === "ok" && p.answers[e.index]?.tries === 1).length;
  const partLabel = atSummary
    ? tr("s6.lessons.part.done")
    : p.pos === 0
      ? tr("s6.lessons.part.intro")
      : tr("s6.lessons.part", { n: part + 1, name: lesson.sections[part].title });
  const pct = Math.round((Math.min(p.pos, n) / n) * 100);
  const outline = <Outline lesson={lesson} part={part} tr={tr} />;

  const renderStep = (index: number, step: LessonStep) => {
    const isCur = cur?.index === index;
    return (
      <div key={step.id} className="space-y-3">
        {steps[index].section !== steps[index - 1]?.section && (
          <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>{tr("s6.lessons.part", { n: steps[index].section + 1, name: lesson.sections[steps[index].section].title })}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        )}
        <Bubble>
          <RichText text={step.kind === "teach" ? step.text : step.prompt} />
          {isExercise(step) && (
            <ExerciseBlock
              code={lesson.code}
              ex={step}
              answer={p.answers[index]}
              active={isCur}
              tr={tr}
              onResolve={(a) => resolve(index, a)}
            />
          )}
        </Bubble>
        {step.kind === "teach" &&
          (step.more ?? []).slice(0, p.extra[index] ?? 0).map((m) => (
            <Bubble key={m}>
              <RichText text={m} />
            </Bubble>
          ))}
      </div>
    );
  };

  const nextStep = cur ? steps[cur.index + 1] : undefined;
  const nextLabel = !nextStep ? tr("s6.lessons.chip.summary") : nextStep.section !== cur?.section ? tr("s6.lessons.chip.nextPart") : tr("s6.lessons.chip.next");
  const moreLeft = cur?.step.kind === "teach" && (cur.step.more?.length ?? 0) > (p.extra[cur.index] ?? 0);

  return (
    <div className="flex h-dvh flex-col">
      <LessonHeader title={lesson.title} partLabel={partLabel} pct={atSummary ? 100 : pct} onOutline={() => setOutlineOpen(true)} tr={tr} />

      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6">
          <div className={cn(TAKE_COLUMN, "mx-auto space-y-4")}>
            {!ready ? null : atSummary ? (
              <LessonSummary
                lesson={lesson}
                firstTry={firstTry}
                total={exercises.length}
                xp={p.xp ?? 0}
                done={Boolean(p.done)}
                finishError={finishError}
                nextCode={nextCode}
                practiceHref={practiceHref}
                tr={tr}
              />
            ) : (
              <>
                <section className="rounded-2xl border bg-card p-4">
                  <b>{tr("s6.lessons.intro.title")}</b>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {lesson.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {tr("s6.lessons.intro.meta", { min: lesson.minutes, parts: lesson.sections.length })}
                  </p>
                </section>
                {p.pos === 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={chipPrimary} onClick={advance}>
                      {tr("s6.lessons.intro.start")}
                    </button>
                  </div>
                )}
                {steps.slice(0, p.pos).map((s) => renderStep(s.index, s.step))}
                {cur && curDone && (
                  <div className="flex flex-wrap gap-2">
                    {cur.step.kind === "teach" ? (
                      <>
                        <button type="button" className={chipPrimary} onClick={advance}>
                          {tr("s6.lessons.chip.ready")}
                        </button>
                        {moreLeft && (
                          <button type="button" className={chipBase} onClick={more}>
                            {tr("s6.lessons.chip.explain")}
                          </button>
                        )}
                        {moreLeft && (
                          <button type="button" className={chipBase} onClick={more}>
                            {tr("s6.lessons.chip.example")}
                          </button>
                        )}
                      </>
                    ) : (
                      <button type="button" className={chipPrimary} onClick={advance}>
                        {nextLabel}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
            {saveFailed && <p className="text-xs text-muted-foreground">{tr("s6.lessons.saveError")}</p>}
            <div ref={bottom} />
          </div>
        </main>
        <aside aria-label={tr("s6.lessons.outline.title")} className="hidden w-80 shrink-0 overflow-y-auto border-l bg-card lg:block">
          <h2 className="px-4 pt-4 font-semibold">{tr("s6.lessons.outline.title")}</h2>
          {outline}
        </aside>
      </div>

      <Sheet open={outlineOpen} onOpenChange={setOutlineOpen}>
        <SheetContent side="right" className="w-4/5 max-w-sm">
          <SheetHeader>
            <SheetTitle>{tr("s6.lessons.outline.title")}</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto">{outline}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
