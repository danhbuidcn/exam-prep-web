import Link from "next/link";
import { Check, Clock, Target, TrendingUp } from "lucide-react";
import type { PaceStatus } from "@exam-prep/core";
import { card } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Writes `YYYY-MM-DD` as `dd/mm/yyyy`. */
export const dmy = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}/${day.slice(0, 4)}`;

export function paceLabel(pace: PaceStatus, locale: Locale): string {
  return pace.kind === "on" ? t(locale, "pace.on") : fill(t(locale, pace.kind === "ahead" ? "pace.ahead" : "pace.behind"), { n: Math.abs(pace.days) });
}

/** "Đúng tiến độ" / "Đi trước N ngày" / "Chậm N ngày": a chip that links to the pace screen. */
export function PaceChip({ pace, locale, className }: { pace: PaceStatus; locale: Locale; className?: string }) {
  const Icon = pace.kind === "ahead" ? TrendingUp : pace.kind === "behind" ? Clock : Check;
  return (
    <Link
      href="/ielts/plan/pace"
      title={fill(t(locale, "pace.chipTitle"), { d: dmy(pace.finishOn), n: pace.pace })}
      data-testid="pace-chip"
      data-kind={pace.kind}
      className={cn("inline-flex h-[30px] items-center gap-1 whitespace-nowrap rounded-full border px-3 text-[13px] font-semibold",
        pace.kind === "ahead" ? "border-primary/45 bg-primary/8 text-primary" : pace.kind === "behind" ? "border-warning/45 bg-warning/8 text-warning" : "border-success/40 bg-card text-success", className)}
    >
      <Icon className="size-3.5" aria-hidden />
      {paceLabel(pace, locale)}
    </Link>
  );
}

/** "Hôm nay" card: today's target by pace, the minimum, standing against the plan, expected finish. */
export function PaceCard({ pace, day, last, locale }: { pace: PaceStatus; day: number; last: number; locale: Locale }) {
  const to = Math.min(day + pace.target - 1, last);
  const goal = to > day ? fill(t(locale, "pace.goalMany"), { a: day, b: to, n: to - day + 1 }) : fill(t(locale, "pace.goalOne"), { a: day });
  const left = Math.max(0, pace.minimum - pace.doneToday);
  const sub = pace.reached
    ? fill(t(locale, "pace.met"), { n: pace.minimum })
    : fill(t(locale, pace.doneToday ? "pace.minimumLeft" : "pace.minimum"), { n: pace.minimum, k: left });
  return (
    <section className={cn(card, "flex flex-col gap-2.5 p-4")} aria-label={t(locale, "pace.label")} data-testid="pace-card">
      <div className="flex items-center gap-3">
        <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-primary/12 text-primary" aria-hidden>
          <Target className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col">
          <b className="text-base leading-6" data-testid="pace-goal">
            {goal}
          </b>
          <small className="text-[13px] leading-5 text-muted-foreground">{sub}</small>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <PaceChip pace={pace} locale={locale} />
        <span className="text-[13px] text-muted-foreground">{fill(t(locale, "pace.finish"), { d: dmy(pace.finishOn) })}</span>
        <Link href="/ielts/plan/pace" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">
          {fill(t(locale, "pace.link"), { n: pace.pace })}
        </Link>
      </div>
      {pace.kind === "behind" && <p className="text-sm text-muted-foreground">{t(locale, "pace.behindHint")}</p>}
    </section>
  );
}
