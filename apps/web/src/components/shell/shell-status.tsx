import Link from "next/link";
import { Flame } from "lucide-react";
import type { TodayTasks } from "@exam-prep/core";
import { Bar } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** What the top bar and the sidebar say about the learner: streak, today's tasks, progress to the target band. */
export type ShellStatus = { streak: number; tasks: Pick<TodayTasks, "done" | "total">; roadShare: number; target: string };

/** Pure: the road's progress is the share of steps passed; `today` is null when the road cannot be read. */
export function shellStatus(streak: number, today: { day: number; total: number; finished: boolean; items: { done: boolean }[] } | null, target = "7.0"): ShellStatus {
  if (!today) return { streak, tasks: { done: 0, total: 0 }, roadShare: 0, target };
  const done = today.items.filter((item) => item.done).length;
  return { streak, tasks: { done, total: today.items.length }, roadShare: today.finished ? 1 : (today.day - 1) / today.total, target };
}

/** Streak 🔥 · progress bar to the target band (labelled) · "Today x/y tasks" chip that opens Today. */
export function ShellStatusRow({ status, locale, className, stacked }: { status: ShellStatus; locale: Locale; className?: string; stacked?: boolean }) {
  const { tasks } = status;
  const pct = Math.round(status.roadShare * 100);
  const complete = tasks.total > 0 && tasks.done >= tasks.total;
  const chip = (
    <Link
      href="/ielts/plan/today"
      className={cn("flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-semibold tabular-nums", complete ? "bg-success/15 text-success" : "bg-muted text-foreground")}
    >
      {tasks.total ? fill(t(locale, "status.today"), { done: tasks.done, total: tasks.total }) : t(locale, "status.noTasks")}
    </Link>
  );
  const streak = (
    <span className="flex items-center gap-1 font-semibold" title={t(locale, "streak")}>
      <Flame className="size-[18px] text-warning" aria-hidden />
      {status.streak}
    </span>
  );
  const progress = (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Bar value={pct} />
      <small className="truncate text-xs tabular-nums text-muted-foreground">{fill(t(locale, "status.toBand"), { band: status.target, pct })}</small>
    </div>
  );
  return stacked ? (
    <div className={cn("flex flex-col gap-2", className)} data-testid="shell-status">
      <div className="flex items-center justify-between gap-3">
        {streak}
        {chip}
      </div>
      {progress}
    </div>
  ) : (
    <div className={cn("flex items-center gap-3", className)} data-testid="shell-status">
      {streak}
      {progress}
      {chip}
    </div>
  );
}
