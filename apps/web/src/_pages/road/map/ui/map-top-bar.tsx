"use client";

import Link from "next/link";
import type { Ref } from "react";
import { Check, Flame, Play, Target } from "lucide-react";
import type { RoadMapData } from "@exam-prep/core";
import { PaceChip } from "@/features/study-pace";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { MilestoneProgress } from "../model/milestone-progress";
import { SurveyLink } from "./survey-link";

export function MapTopBar({
  map,
  band,
  progress,
  met,
  locale,
  barRef,
}: {
  map: RoadMapData;
  band: string | null;
  progress: MilestoneProgress;
  met: boolean;
  locale: Locale;
  barRef: Ref<HTMLDivElement>;
}) {
  const { milestone, pct } = progress;
  return (
    <div className="rtop" ref={barRef}>
      <div className="rtop-in">
        <span className="rband" title={t(locale, "map.bandTitle")}>
          <Target className="size-4" aria-hidden />
          {band ? (
            <>
              <b>{band}</b>
              <span className="arr">→</span>
              7.0
            </>
          ) : (
            <>
              <b>{t(locale, "band.none")}</b>
              <span className="arr">·</span>
              <SurveyLink locale={locale} className="underline" />
            </>
          )}
        </span>
        <span className="rms">
          <span className="rms-t">{fill(t(locale, "map.milestoneLine"), { m: milestone.m, u: map.currentUnit, n: milestone.unit })}</span>
          <span
            className="rbar"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={fill(t(locale, "map.milestoneBar"), { m: milestone.m })}
          >
            <i style={{ width: `${Math.max(pct, 3)}%` }} />
          </span>
        </span>
        <span className="stat fl" title={t(locale, "map.streakTitle")} data-testid="map-streak">
          <Flame className="size-4" aria-hidden />
          {map.streak}
        </span>
        <span className={cn("rtoday", met && "ok")}>
          {met ? (
            <>
              <Check className="size-3.5" aria-hidden />
              {t(locale, "map.todayMet")}
            </>
          ) : (
            fill(t(locale, "map.todayGoal"), { n: map.pace.minimum })
          )}
        </span>
        <PaceChip pace={map.pace} locale={locale} />
        <Link href="/ielts/plan/today" className="btn out sm r7-tgo" data-testid="map-today-link">
          <Play className="size-3.5" aria-hidden />
          {t(locale, "map.today")}
        </Link>
      </div>
    </div>
  );
}
