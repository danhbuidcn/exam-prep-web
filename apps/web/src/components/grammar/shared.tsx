import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { grammarCheckResult, grammarLesson, grammarMistakes, grammarOverview, grammarTopic, publicExercise, startGrammarCheck, GrammarAnswerResult } from "@exam-prep/core";
import { cn } from "@/lib/utils";

// API shapes (type-only imports from core: no drift between API and UI).
export type Overview = Awaited<ReturnType<typeof grammarOverview>>;
export type OverviewTier = Overview["tiers"][number];
export type TopicPage = Awaited<ReturnType<typeof grammarTopic>>;
export type Lesson = Awaited<ReturnType<typeof grammarLesson>>;
export type Exercise = ReturnType<typeof publicExercise>;
export type Mistake = Awaited<ReturnType<typeof grammarMistakes>>[number];
export type CheckState = Awaited<ReturnType<typeof startGrammarCheck>>;
export type CheckResult = Awaited<ReturnType<typeof grammarCheckResult>>;
export type AnswerResult = GrammarAnswerResult;
export type ExerciseType = Exercise["type"];
export type Lang = "vi" | "en";

export const EXERCISE_TYPES: ExerciseType[] = ["recognition", "fill", "correct", "transform"];

/** Link path of a lesson (mixed sets use topic "sets" and the set id). */
export const lessonHref = (topicSlug: string | null, lessonSlug: string, kind: string, lessonId: string) =>
  kind === "set" || !topicSlug ? `/ielts/grammar/sets/${lessonId}` : `/ielts/grammar/${topicSlug}/${lessonSlug}`;

/** "B. works" for A–D, "Câu đã đúng" for the already-correct marker, else the text. */
export function answerText(exercise: Pick<Exercise, "type" | "options">, value: string, alreadyCorrectLabel: string): string {
  if (value === "__ok__") return alreadyCorrectLabel;
  if (exercise.type === "recognition" && exercise.options) {
    const i = "ABCD".indexOf(value.trim().toUpperCase());
    return i >= 0 ? `${"ABCD"[i]}. ${exercise.options[i] ?? ""}` : value;
  }
  return value;
}

export const card = "rounded-2xl border bg-card";
export const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-50";
export const btnPrimary = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/85");
export const btnOutline = cn(btn, "border bg-card hover:bg-muted");
export const btnGhost = cn(btn, "hover:bg-muted");
export const chip = "inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium";
export const chipTone = {
  ok: "bg-success/12 text-success",
  warn: "bg-warning/12 text-warning",
  new: "bg-primary/12 text-primary-text",
  muted: "bg-muted text-muted-foreground",
};

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary-text hover:underline">
      <ChevronLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}

export function PageHead({ title, sub, action }: { title: React.ReactNode; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="min-w-0 text-2xl font-semibold">
        {title}
        {sub && <span className="ml-2 text-sm font-normal text-muted-foreground">{sub}</span>}
      </h1>
      {action}
    </div>
  );
}
