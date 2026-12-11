import { Lock, Star } from "lucide-react";
import type { UpcomingStep } from "@exam-prep/core";
import { card } from "@/entities/study-plan";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { ICON_CELL, KIND } from "@/entities/learning-road";

export function DayUpcoming({ steps, locale }: { steps: UpcomingStep[]; locale: Locale }) {
  if (!steps.length) return null;
  return (
    <section className="flex flex-col gap-2.5" data-testid="day-upcoming">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t(locale, "day.upcoming")}</h2>
      <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {steps.map((step) => {
          const [skill, Icon] = KIND[step.kinds[0] ?? ""] ?? (["p", Star] as const);
          return (
            <li key={step.day} className={cn(card, "flex items-center gap-3 px-4 py-3")}>
              <span
                aria-hidden
                className={cn("flex size-10 flex-none items-center justify-center rounded-[12px] opacity-70", ICON_CELL[skill])}
              >
                <Icon className="size-[18px]" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <small className="text-xs text-muted-foreground">
                  {fill(t(locale, "day.upcomingStep"), { n: step.day, m: step.minutes })}
                </small>
                <b className="truncate text-sm font-semibold">{step.title}</b>
              </span>
              <Lock className="size-4 flex-none text-muted-foreground" aria-label={t(locale, "day.upcomingLocked")} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
