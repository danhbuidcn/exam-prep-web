"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, List, Sparkles } from "lucide-react";
import { Burst, Sprout } from "@/components/ui/sprout";
import type { Lesson, LessonStep } from "@exam-prep/core/src/s6/lessons/types";
import { flattenSteps, isExercise } from "@exam-prep/core/src/s6/lessons/catalog";
import { isStepDone } from "@exam-prep/core/src/s6/lessons/grade";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { finishLessonAction } from "@/shared/api";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { ExerciseBlock } from "./exercise-block";
import { Outline } from "./outline";
import { emptyProgress, loadProgress, saveProgress, type LessonProgress, type StepAnswer } from "@/components/lessons/progress-store";
import { RichText } from "./rich-text";
import { TAKE_COLUMN } from "@/components/take/stage";

const chipBase = "min-h-11 rounded-full border px-4 text-sm font-medium hover:bg-muted";
const chipPrimary = "min-h-11 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85";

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
      const text = t(locale, `s6.lessons.${key}`);
      return vars ? fill(text, vars) : text;
    },
    [locale],
  );
  const steps = flattenSteps(lesson);
  const n = steps.length;
  const exercises = steps.filter((s) => isExercise(s.step));
  const [p, setP] = useState<LessonProgress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [finishError, setFinishError] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const finishing = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setP(loadProgress(lesson.code) ?? emptyProgress());
    setReady(true);
  }, [lesson.code]);

  useEffect(() => {
    if (ready && !saveProgress(lesson.code, p)) setSaveFailed(true);
  }, [ready, p, lesson.code]);

  const atSummary = p.pos > n;
  useEffect(() => {
    if (!ready || !atSummary || p.done || finishing.current) return;
    finishing.current = true;
    finishLessonAction(lesson.code)
      .then(({ xp }) => {
        setFinishError(false);
        setP((cur) => ({ ...cur, done: true, xp }));
      })
      .catch(() => setFinishError(true))
      .finally(() => {
        finishing.current = false;
      });
  }, [ready, atSummary, p.done, lesson.code]);

  useEffect(() => {
    if (ready) bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [ready, p.pos, p.answers, p.extra]);

  const cur = p.pos >= 1 && p.pos <= n ? steps[p.pos - 1] : null;
  const part = atSummary ? lesson.sections.length : cur ? cur.section : 0;
  const curDone = cur ? (cur.step.kind === "teach" ? true : isStepDone(p.answers[cur.index]?.state ?? "none")) : false;

  const advance = () => setP((c) => ({ ...c, pos: c.pos + 1 }));
  const resolve = (index: number, a: StepAnswer) => setP((c) => ({ ...c, answers: { ...c.answers, [index]: a } }));
  const more = () => cur && setP((c) => ({ ...c, extra: { ...c.extra, [cur.index]: (c.extra[cur.index] ?? 0) + 1 } }));

  const firstTry = exercises.filter((e) => p.answers[e.index]?.state === "ok" && p.answers[e.index]?.tries === 1).length;
  const partLabel = atSummary
    ? tr("part.done")
    : p.pos === 0
      ? tr("part.intro")
      : tr("part", { n: part + 1, name: lesson.sections[part].title });
  const pct = Math.round((Math.min(p.pos, n) / n) * 100);
  const outline = <Outline lesson={lesson} part={part} tr={tr} />;

  const renderStep = (index: number, step: LessonStep) => {
    const isCur = cur?.index === index;
    return (
      <div key={step.id} className="space-y-3">
        {steps[index].section !== steps[index - 1]?.section && (
          <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>{tr("part", { n: steps[index].section + 1, name: lesson.sections[steps[index].section].title })}</span>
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
  const nextLabel = !nextStep ? tr("chip.summary") : nextStep.section !== cur?.section ? tr("chip.nextPart") : tr("chip.next");
  const moreLeft = cur?.step.kind === "teach" && (cur.step.more?.length ?? 0) > (p.extra[cur.index] ?? 0);

  return (
    <div className="flex h-dvh flex-col">
      <header className="shrink-0 border-b bg-card">
        <div className="flex h-14 items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <Link
            href="/ielts/lessons"
            aria-label={tr("back")}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-medium hover:bg-muted"
          >
            <ChevronLeft className="size-5" aria-hidden />
            <span className="hidden sm:inline">{tr("back")}</span>
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">{tr("tutor")}</p>
            <p className="truncate text-sm font-semibold">{lesson.title}</p>
          </div>
          <span className="max-w-[40%] shrink-0 truncate rounded-full bg-muted px-3 py-1 text-xs font-medium">{partLabel}</span>
          <button
            type="button"
            onClick={() => setOutlineOpen(true)}
            aria-label={tr("outline.open")}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted lg:hidden"
          >
            <List className="size-5" aria-hidden />
          </button>
        </div>
        <div className="h-1 bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary transition-[width]" style={{ width: `${atSummary ? 100 : pct}%` }} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6">
          <div className={cn(TAKE_COLUMN, "mx-auto space-y-4")}>
            {!ready ? null : atSummary ? (
              <section className="relative overflow-hidden rounded-[var(--radius-hero)] border bg-card p-6 text-center shadow-card">
                <Burst />
                <Sprout size={88} className="mx-auto" />
                <h1 className="mt-2 text-xl font-semibold">{tr("summary.title")}</h1>
                <p className="text-muted-foreground">{lesson.title}</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted p-3">
                    <b className="text-lg">
                      {firstTry} / {exercises.length}
                    </b>
                    <p className="text-xs text-muted-foreground">{tr("summary.first")}</p>
                  </div>
                  <div className="rounded-xl bg-muted p-3">
                    <b className="text-lg">{(p.xp ?? 0) > 0 ? tr("summary.xp", { n: p.xp ?? 0 }) : p.done ? "0 XP" : "…"}</b>
                    <p className="text-xs text-muted-foreground">{(p.xp ?? 0) > 0 ? tr("summary.xpFirst") : tr("summary.xpKept")}</p>
                  </div>
                </div>
                {finishError && (
                  <p className="mt-3 text-sm text-warning" role="alert">
                    {tr("doneError")}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {nextCode ? (
                    <Link href={`/ielts/lessons/${nextCode}`} className={cn(chipPrimary, "inline-flex items-center")}>
                      {tr("summary.next")}
                    </Link>
                  ) : (
                    <Link href="/ielts/lessons" className={cn(chipPrimary, "inline-flex items-center")}>
                      {tr("summary.back")}
                    </Link>
                  )}
                  <Link href={practiceHref} className={cn(chipBase, "inline-flex items-center bg-card")}>
                    {tr("summary.practice")}
                  </Link>
                </div>
              </section>
            ) : (
              <>
                <section className="rounded-2xl border bg-card p-4">
                  <b>{tr("intro.title")}</b>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {lesson.goals.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {tr("intro.meta", { min: lesson.minutes, parts: lesson.sections.length })}
                  </p>
                </section>
                {p.pos === 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={chipPrimary} onClick={advance}>
                      {tr("intro.start")}
                    </button>
                  </div>
                )}
                {steps.slice(0, p.pos).map((s) => renderStep(s.index, s.step))}
                {cur && curDone && (
                  <div className="flex flex-wrap gap-2">
                    {cur.step.kind === "teach" ? (
                      <>
                        <button type="button" className={chipPrimary} onClick={advance}>
                          {tr("chip.ready")}
                        </button>
                        {moreLeft && (
                          <button type="button" className={chipBase} onClick={more}>
                            {tr("chip.explain")}
                          </button>
                        )}
                        {moreLeft && (
                          <button type="button" className={chipBase} onClick={more}>
                            {tr("chip.example")}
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
            {saveFailed && <p className="text-xs text-muted-foreground">{tr("saveError")}</p>}
            <div ref={bottom} />
          </div>
        </main>
        <aside aria-label={tr("outline.title")} className="hidden w-80 shrink-0 overflow-y-auto border-l bg-card lg:block">
          <h2 className="px-4 pt-4 font-semibold">{tr("outline.title")}</h2>
          {outline}
        </aside>
      </div>

      <Sheet open={outlineOpen} onOpenChange={setOutlineOpen}>
        <SheetContent side="right" className="w-4/5 max-w-sm">
          <SheetHeader>
            <SheetTitle>{tr("outline.title")}</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto">{outline}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
