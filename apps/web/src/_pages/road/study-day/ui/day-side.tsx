import { Check, Flame } from "lucide-react";
import { ROAD_TIER_RANGES, type RoadTodayPlan } from "@exam-prep/core";
import { card } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

const DOT: Record<string, string> = {
  done: "bg-success border-success",
  now: "border-[3px] border-primary bg-card",
  later: "bg-muted border-input",
  skipped: "bg-muted border-input opacity-40",
};
const heading = "text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export function DaySide({ plan, locale }: { plan: RoadTodayPlan; locale: Locale }) {
  return (
    <aside
      aria-label={t(locale, "day.sideLabel")}
      data-testid="day-side"
      className="hidden lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-4"
    >
      <section className={cn(card, "flex flex-col gap-3 p-5")}>
        <h2 className={heading}>{t(locale, "day.sideStreak")}</h2>
        <div className="flex items-center gap-2.5">
          <Flame className="size-7 text-amber-500" aria-hidden />
          <b className="text-[32px] font-semibold leading-9 tabular-nums">{plan.streak}</b>
          <span>{t(locale, "day.streakUnit")}</span>
        </div>
        <p className="text-[13px] text-muted-foreground">
          {plan.reached ? t(locale, "day.reached") : fill(t(locale, "day.streakKeepN"), { n: plan.pace.minimum })}
        </p>
      </section>

      <section className={cn(card, "flex flex-col gap-3 p-5")}>
        <h2 className={heading}>{t(locale, "day.week")}</h2>
        <ol className="flex justify-between" data-testid="day-side-week">
          {plan.week.map((d) => (
            <li key={d.day} className="flex flex-col items-center gap-1.5">
              <span
                role="img"
                aria-label={fill(t(locale, `day.dot.${d.dot}`), { n: d.day })}
                className={cn("size-4 rounded-full border", DOT[d.dot])}
              />
              <span className="text-xs text-muted-foreground">{d.day}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={cn(card, "flex flex-col gap-3 p-5")}>
        <h2 className={heading}>{t(locale, "day.sideProgress")}</h2>
        <p className="text-sm text-muted-foreground">
          <b className="text-xl font-semibold leading-7 text-foreground">{fill(t(locale, "day.progressDay"), { n: plan.day })}</b> /{" "}
          {plan.total}
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={plan.total}
          aria-valuenow={plan.day - 1}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <i
            className="block h-full min-w-1 rounded-full bg-primary"
            style={{ width: `${Math.round(((plan.day - 1) / plan.total) * 100)}%` }}
          />
        </div>
        <ol className="flex flex-col gap-0.5">
          {ROAD_TIER_RANGES.map((range) => {
            const now = range.tier === plan.tier;
            const past = range.last < plan.day;
            return (
              <li
                key={range.tier}
                data-state={now ? "now" : past ? "past" : "later"}
                className={cn(
                  "flex min-h-9 items-center gap-2.5 rounded-[10px] px-2 py-1 text-sm",
                  now ? "bg-primary/8 font-semibold" : past ? "" : "text-muted-foreground",
                )}
              >
                <span className="flex w-4 flex-none justify-center text-success" aria-hidden>
                  {past && <Check className="size-3.5" />}
                </span>
                <span className="min-w-0 flex-1">{t(locale, `tier.${range.tier}`)}</span>
                <span className="text-[13px] font-normal tabular-nums text-muted-foreground">
                  {fill(t(locale, "day.tierDays"), { a: range.first, b: range.last })}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </aside>
  );
}
