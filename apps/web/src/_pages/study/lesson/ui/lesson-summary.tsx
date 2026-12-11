import Link from "next/link";
import type { Lesson } from "@exam-prep/core/src/modules/lesson/domain/types";
import { Burst, Sprout } from "@/shared/ui";
import { cn } from "@/shared/lib";

export const chipBase = "min-h-11 rounded-full border px-4 text-sm font-medium hover:bg-muted";
export const chipPrimary = "min-h-11 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85";

export function LessonSummary({
  lesson,
  firstTry,
  total,
  xp,
  done,
  finishError,
  nextCode,
  practiceHref,
  tr,
}: {
  lesson: Lesson;
  firstTry: number;
  total: number;
  xp: number;
  done: boolean;
  finishError: boolean;
  nextCode: string | null;
  practiceHref: string;
  tr: (key: string, vars?: Record<string, string | number>) => string;
}) {
  return (
    <section className="relative overflow-hidden rounded-[var(--radius-hero)] border bg-card p-6 text-center shadow-card">
      <Burst />
      <Sprout size={88} className="mx-auto" />
      <h1 className="mt-2 text-xl font-semibold">{tr("s6.lessons.summary.title")}</h1>
      <p className="text-muted-foreground">{lesson.title}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-muted p-3">
          <b className="text-lg">
            {firstTry} / {total}
          </b>
          <p className="text-xs text-muted-foreground">{tr("s6.lessons.summary.first")}</p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <b className="text-lg">{xp > 0 ? tr("s6.lessons.summary.xp", { n: xp }) : done ? "0 XP" : "…"}</b>
          <p className="text-xs text-muted-foreground">{xp > 0 ? tr("s6.lessons.summary.xpFirst") : tr("s6.lessons.summary.xpKept")}</p>
        </div>
      </div>
      {finishError && (
        <p className="mt-3 text-sm text-warning" role="alert">
          {tr("s6.lessons.doneError")}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {nextCode ? (
          <Link href={`/ielts/lessons/${nextCode}`} className={cn(chipPrimary, "inline-flex items-center")}>
            {tr("s6.lessons.summary.next")}
          </Link>
        ) : (
          <Link href="/ielts/lessons" className={cn(chipPrimary, "inline-flex items-center")}>
            {tr("s6.lessons.summary.back")}
          </Link>
        )}
        <Link href={practiceHref} className={cn(chipBase, "inline-flex items-center bg-card")}>
          {tr("s6.lessons.summary.practice")}
        </Link>
      </div>
    </section>
  );
}
