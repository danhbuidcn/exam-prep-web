import Link from "next/link";
import { ArrowRight, Check, Circle, PlayCircle } from "lucide-react";
import { todayTasks, type ResumeCard, type TodayView } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { btnPrimary, card } from "@/components/plan/shared";

export function TodayTasksCard({ plan, locale, resume }: { plan: TodayView; locale: Locale; resume?: ResumeCard | null }) {
  const tasks = todayTasks(plan);
  const started = tasks.done > 0;
  return (
    <section className={cn(card, "space-y-4 p-4 md:p-6")} aria-labelledby="today-tasks-title" data-testid="today-tasks">
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground">{fill(t(locale, "day.progressDay"), { n: plan.day })}</p>
        <h2 id="today-tasks-title" className="text-xl font-semibold">
          {plan.finished ? t(locale, "day.endTitle") : plan.title}
        </h2>
        {!plan.finished && (
          <p className="text-sm text-muted-foreground">
            {fill(t(locale, "status.today"), { done: tasks.done, total: tasks.total })} ·{" "}
            {fill(t(locale, "day.totals"), { n: tasks.left, m: tasks.minutesLeft })}
          </p>
        )}
      </div>
      {resume && (
        <Link
          href={`/ielts/${resume.skill}/${resume.testId}${resume.parts.length ? `?parts=${resume.parts.join(",")}` : ""}`}
          className="flex min-h-11 items-center gap-3 rounded-2xl bg-primary/10 p-3 hover:bg-primary/15"
        >
          <PlayCircle className="size-5 shrink-0 text-primary-text" aria-hidden />
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {fill(t(locale, "plan.continue"), { title: resume.title ?? t(locale, `kind.${resume.skill}`) })}
          </span>
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      )}
      <ul className="space-y-2">
        {plan.items.map((item) => (
          <li
            key={item.key}
            className={cn("flex min-h-11 items-center gap-3 rounded-2xl border bg-card px-3 py-2", item.done && "opacity-70")}
            data-testid="today-task"
          >
            {item.done ? (
              <Check className="size-5 shrink-0 text-success" aria-hidden />
            ) : (
              <Circle className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            )}
            <span className={cn("min-w-0 flex-1 truncate font-medium", item.done && "line-through")}>{item.title}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{fill(t(locale, "day.min"), { n: item.minutes })}</span>
          </li>
        ))}
      </ul>
      <Link href="/ielts/plan/today" className={cn(btnPrimary, "w-full")}>
        {t(locale, started ? "day.continue" : "day.start")}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
