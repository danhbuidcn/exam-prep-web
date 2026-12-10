"use client";

import Link from "next/link";
import { Flame, Minus, Play, SkipForward, Target, Trophy } from "lucide-react";
import type { RoadMapData, TodayView } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { MilestoneProgress } from "../model/milestone-progress";
import { SurveyLink } from "./survey-link";

const DOT_ICON = { done: Flame, now: Target, skipped: SkipForward } as const;

export function TodayCard({ map, today, met, locale }: { map: RoadMapData; today: TodayView; met: boolean; locale: Locale }) {
  const nextItem = today.items[today.next] ?? null;
  return (
    <section className="rcard rday r7-tc" data-testid="map-today">
      <div className="rday-h">
        <span className="rday-f">
          <Flame className="size-[22px]" aria-hidden />
        </span>
        <div>
          <b>{fill(t(locale, "map.streakDays"), { n: map.streak })}</b>
          <small className={met ? "ok" : ""}>
            {map.finished
              ? t(locale, "map.roadFinished")
              : met
                ? t(locale, "map.todayReached")
                : fill(t(locale, "map.todayGoal"), { n: map.pace.minimum })}
          </small>
        </div>
      </div>
      <ol className="rday-w">
        {today.week.map((d) => {
          const Icon = DOT_ICON[d.dot as keyof typeof DOT_ICON] ?? Minus;
          return (
            <li key={d.day} className={cn(d.dot === "done" && "on", d.dot === "now" && "now")}>
              <span>
                <Icon className="size-3.5" aria-hidden />
              </span>
              <small>{d.day}</small>
            </li>
          );
        })}
      </ol>
      {nextItem?.href && (
        <>
          <p className="r7-nx">
            <b>{nextItem.title}</b>
            <small>{fill(t(locale, "map.minutes"), { n: nextItem.minutes })}</small>
          </p>
          <Link href={nextItem.href} prefetch={false} className="btn pri wide" data-testid="map-today-go">
            <Play className="size-4" aria-hidden />
            {t(locale, today.items.some((i) => i.done) ? "map.continue" : "map.begin")}
          </Link>
        </>
      )}
      <Link href="/ielts/plan/today" className="btn ghost wide">
        {t(locale, "map.openToday")}
      </Link>
    </section>
  );
}

export function GoalCard({
  map,
  band,
  progress,
  locale,
}: {
  map: RoadMapData;
  band: string | null;
  progress: MilestoneProgress;
  locale: Locale;
}) {
  const { milestone, pct } = progress;
  return (
    <section className="rcard rgoalc">
      <div className="rgc-h">
        <div>
          <small>{t(locale, "map.band")}</small>
          <b className="rbig">
            {band ? (
              <>
                {band} <span>→ 7.0</span>
              </>
            ) : (
              <>
                {t(locale, "band.none")}
                <SurveyLink locale={locale} className="block text-base underline" />
              </>
            )}
          </b>
        </div>
        <span className="rtro-s">
          <Trophy className="size-5" aria-hidden />
        </span>
      </div>
      <div className="rgc-m">
        <div className="rgc-mt">
          <b>{fill(t(locale, "map.msTitle"), { m: milestone.m, b: milestone.band.toFixed(1) })}</b>
          <span>{fill(t(locale, "map.msUnits"), { u: map.currentUnit, n: milestone.unit })}</span>
        </div>
        <span className="rbar">
          <i style={{ width: `${Math.max(pct, 3)}%` }} />
        </span>
        <small>
          {map.finished
            ? t(locale, "map.msAll")
            : fill(t(locale, "map.msAfter"), { d: milestone.day, n: Math.max(0, milestone.day - map.current) })}
        </small>
      </div>
    </section>
  );
}
