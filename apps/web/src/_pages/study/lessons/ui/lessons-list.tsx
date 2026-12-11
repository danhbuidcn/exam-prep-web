"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, RotateCcw, Target } from "lucide-react";
import { toast } from "sonner";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { clearProgress, loadProgress, statusOf, type LessonProgress } from "@/features/lesson-progress";

export type LessonCardData = {
  code: string;
  title: string;
  description: string;
  level: "foundation" | "advanced";
  minutes: number;
  tab: string;
  parts: number;
  sectionStarts: number[];
};

const chip = "inline-flex w-fit items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium";
const btnPrimary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/85";
const btnOutline =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border bg-card px-5 text-sm font-semibold hover:bg-muted";

const TABS = ["w2", "a1", "g1", "speaking", "reading", "listening"] as const;
const PRACTICE: Record<string, { skill: string; href: string }> = {
  w2: { skill: "writing", href: "/ielts/mock-tests?skill=writing" },
  a1: { skill: "writing", href: "/ielts/mock-tests?skill=writing" },
  g1: { skill: "writing", href: "/ielts/mock-tests?skill=writing" },
  speaking: { skill: "speaking", href: "/ielts/mock-tests?skill=speaking" },
  reading: { skill: "reading", href: "/ielts/mock-tests" },
  listening: { skill: "listening", href: "/ielts/mock-tests?skill=listening" },
};

export function LessonsList({
  lessons,
  allLessons,
  tab,
  criterion,
  locale,
}: {
  lessons: LessonCardData[];
  allLessons: LessonCardData[];
  tab: string;
  criterion: string | null;
  locale: Locale;
}) {
  const tr = (k: string, vars?: Record<string, string | number>) => {
    const text = t(locale, k);
    return vars ? fill(text, vars) : text;
  };
  const [progress, setProgress] = useState<Record<string, LessonProgress | null>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setProgress(Object.fromEntries(allLessons.map((l) => [l.code, loadProgress(l.code)])));
    setReady(true);
  }, [allLessons]);

  const doing = allLessons
    .filter((l) => statusOf(progress[l.code] ?? null) === "doing")
    .sort((a, b) => (progress[b.code]?.updated ?? 0) - (progress[a.code]?.updated ?? 0))[0];
  const partOf = (l: LessonCardData) => Math.max(1, Math.min(l.parts, partNumber(progress[l.code] ?? null, l)));

  const redo = (code: string) => {
    clearProgress(code);
    setProgress((cur) => ({ ...cur, [code]: null }));
    toast(tr("lessons.redo.toast"));
  };

  const practice = PRACTICE[tab] ?? PRACTICE.w2;
  const crit = criterion ? tr(`lessons.criterion.${criterion}`) : null;

  return (
    <div className="space-y-4">
      {ready && doing && !criterion && (
        <section className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
            <BookOpen className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <small className="text-muted-foreground">{tr("lessons.continue.title")}</small>
            <p className="truncate font-semibold">{doing.title}</p>
            <p className="text-sm text-muted-foreground">{tr("lessons.continue.part", { n: partOf(doing), total: doing.parts })}</p>
          </div>
          <Link href={`/ielts/lessons/${doing.code}`} className={btnPrimary}>
            {tr("lessons.action.resume")}
          </Link>
        </section>
      )}

      {!criterion && (
        <nav
          className="flex max-w-full gap-1 overflow-x-auto scroll-fade-x rounded-full bg-muted p-1"
          aria-label={tr("lessons.tabs.label")}
        >
          {TABS.map((k) => (
            <Link
              key={k}
              href={`/ielts/lessons?tab=${k}`}
              aria-current={k === tab ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium",
                k === tab ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tr(`lessons.tab.${k}`)}
            </Link>
          ))}
        </nav>
      )}

      {crit && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-primary/30 bg-primary/8 p-3 text-sm">
          <Target className="size-4 shrink-0 text-primary-text" aria-hidden />
          <span className="min-w-0 flex-1">{tr("lessons.criterion.banner", { name: crit })}</span>
          <Link href="/ielts/lessons" className={btnOutline}>
            {tr("lessons.criterion.clear")}
          </Link>
        </div>
      )}

      {lessons.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <BookOpen className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <h2 className="mt-3 font-semibold">{tr("lessons.empty.title")}</h2>
          <p className="text-sm text-muted-foreground">{tr("lessons.empty.desc")}</p>
          <Link href="/ielts/lessons" className={cn(btnOutline, "mt-4")}>
            {tr("lessons.empty.other")}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {lessons.map((l) => {
              const p = progress[l.code] ?? null;
              const st = ready ? statusOf(p) : "new";
              return (
                <article key={l.code} className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="min-w-0 flex-1 font-semibold">{l.title}</h2>
                    {st === "done" && <span className={cn(chip, "bg-success/12 text-success")}>{tr("lessons.status.done")}</span>}
                    {st === "doing" && (
                      <span className={cn(chip, "bg-warning/12 text-warning")}>
                        {tr("lessons.status.doing", { n: partOf(l), total: l.parts })}
                      </span>
                    )}
                    {st === "new" && <span className={cn(chip, "bg-muted text-muted-foreground")}>{tr("lessons.status.new")}</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">{l.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className={cn(chip, l.level === "foundation" ? "bg-primary/12 text-primary-text" : "bg-warning/12 text-warning")}>
                      {tr(`lessons.level.${l.level}`)}
                    </span>
                    <span className={cn(chip, "bg-muted text-muted-foreground")}>{tr(`lessons.tab.${l.tab}`)}</span>
                    <span className={cn(chip, "bg-muted text-muted-foreground")}>{tr("lessons.minutes", { n: l.minutes })}</span>
                  </div>
                  <div className="mt-auto">
                    {st === "done" ? (
                      <button type="button" onClick={() => redo(l.code)} className={btnOutline}>
                        <RotateCcw className="size-4" aria-hidden />
                        {tr("lessons.action.redo")}
                      </button>
                    ) : (
                      <Link href={`/ielts/lessons/${l.code}`} className={btnPrimary}>
                        {tr(st === "doing" ? "lessons.action.resume" : "lessons.action.start")}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          {!criterion && (
            <p className="text-sm text-muted-foreground">
              {tr("lessons.after.lead")}{" "}
              <Link href={practice.href} className="font-medium text-primary-text hover:underline">
                {tr("lessons.after.link", { skill: tr(`lessons.skill.${practice.skill}`) })}
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function partNumber(p: LessonProgress | null, l: LessonCardData): number {
  if (!p || p.pos <= 0) return 1;
  const starts = l.sectionStarts;
  let part = 1;
  starts.forEach((start, i) => {
    if (p.pos - 1 >= start) part = i + 1;
  });
  return part;
}
