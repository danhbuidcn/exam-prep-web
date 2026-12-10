import { Check, Star } from "lucide-react";
import type { TodayView } from "@exam-prep/core";
import { card } from "@/entities/study-plan";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { ICON_CELL, KIND } from "@/entities/learning-road";

const DOT: Record<string, string> = {
  done: "bg-success border-success",
  now: "border-[3px] border-primary bg-card",
  later: "bg-muted border-input",
  skipped: "bg-muted border-input opacity-40",
};

export function DayItems({ plan, locale }: { plan: TodayView; locale: Locale }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {plan.items.map((item, i) => {
        const [skill, Icon] = KIND[item.kind] ?? (["p", Star] as const);
        return (
          <li
            key={item.key}
            data-testid="day-item"
            data-done={item.done}
            className={cn(card, "flex min-h-[68px] items-center gap-3.5 px-4 py-3", i === plan.next && "border-primary")}
          >
            <span aria-hidden className={cn("flex size-11 flex-none items-center justify-center rounded-[14px]", ICON_CELL[skill])}>
              <Icon className="size-5" />
            </span>
            <span className={cn("min-w-0 flex-1 font-semibold", item.done && "text-muted-foreground line-through")}>{item.title}</span>
            <span className="flex-none text-[13px] tabular-nums text-muted-foreground">
              {fill(t(locale, "day.min"), { n: item.minutes })}
            </span>
            <span
              aria-hidden
              className={cn(
                "flex size-7 flex-none items-center justify-center rounded-full border-2",
                item.done ? "day-pop border-primary bg-primary text-primary-foreground" : "border-input",
              )}
            >
              {item.done && <Check className="size-4" />}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function DayWeekDots({ plan, locale }: { plan: TodayView; locale: Locale }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t pt-2 lg:hidden" aria-label={t(locale, "day.week")}>
      <span className="text-xs text-muted-foreground">{t(locale, "day.week")}</span>
      <span className="inline-flex gap-2.5" data-testid="day-week">
        {plan.week.map((d) => (
          <span
            key={d.day}
            role="img"
            aria-label={fill(t(locale, `day.dot.${d.dot}`), { n: d.day })}
            className={cn("size-3 rounded-full border", DOT[d.dot])}
          />
        ))}
      </span>
    </div>
  );
}
