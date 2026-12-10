import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RoadDays } from "@exam-prep/core";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { RoadWeeks } from "./road-weeks";

export function RoadScreen({ road, locale }: { road: RoadDays; locale: Locale }) {
  const finished = road.current > road.total;
  const summary = finished
    ? t(locale, "day.roadDone")
    : fill(t(locale, "day.roadSummary"), { n: road.current, total: road.total, u: road.unit ?? 1, tier: t(locale, `tier.${road.tier}`) });
  const open = road.weeks.find((w) => w.current)?.week ?? road.weeks.at(-1)?.week ?? 1;
  return (
    <div className="flex max-w-[880px] flex-col gap-4" data-testid="day-road">
      <Link
        href="/ielts/plan"
        className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-semibold text-primary"
        data-testid="day-road-back"
      >
        <ChevronLeft className="size-4" aria-hidden />
        {t(locale, "map.back")}
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t(locale, "map.listTitle")}</h1>
        <p className="text-sm text-muted-foreground" data-testid="day-road-summary">
          {summary}
        </p>
      </header>
      {road.startDay > 1 && (
        <p className="flex min-h-11 items-center gap-2 px-1 text-sm text-muted-foreground" data-testid="day-skipped">
          <ChevronRight className="size-4" aria-hidden />
          {fill(t(locale, "day.skipped"), { n: road.startDay - 1 })}
        </p>
      )}
      <RoadWeeks
        weeks={road.weeks}
        openWeek={open}
        labels={{
          weekRow: t(locale, "day.weekRow"),
          weekUnit: t(locale, "day.weekUnit"),
          dayRow: t(locale, "day.dayRow"),
          here: t(locale, "day.here"),
          locked: t(locale, "day.locked"),
          tiers: {
            pre: t(locale, "tier.pre"),
            foundation: t(locale, "tier.foundation"),
            format: t(locale, "tier.format"),
            precision: t(locale, "tier.precision"),
          },
        }}
        vi={locale === "vi"}
      />
    </div>
  );
}
