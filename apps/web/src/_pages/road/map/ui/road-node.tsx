"use client";

import { Check, Lock, Repeat, Star, Trophy } from "lucide-react";
import type { MapDay } from "@exam-prep/core";
import { Ring, type DayJust } from "@/entities/learning-road";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

export const ZIG = [0, 44, 72, 44, 0, -44, -72, -44];

export const nodeKind = (day: MapDay) => ({
  lit: day.state === "current",
  ms: day.kind === "milestone",
  last: day.kind === "check",
  review: day.kind === "review",
});

function nodeIcon(day: MapDay) {
  const { ms, last, review } = nodeKind(day);
  if (ms || last) return Trophy;
  if (review) return Repeat;
  if (day.state === "done" || day.state === "skipped") return Check;
  return day.state === "locked" ? Lock : Star;
}

const stateKey = (day: MapDay) =>
  day.state === "skipped"
    ? "map.aria.skipped"
    : day.state === "done"
      ? "map.aria.done"
      : day.state === "current"
        ? "map.aria.current"
        : "map.aria.locked";

export function RoadNode({
  day,
  top,
  x,
  selected,
  just,
  shaken,
  locale,
  onClick,
}: {
  day: MapDay;
  top: number;
  x: number;
  selected: boolean;
  just: DayJust | null;
  shaken: boolean;
  locale: Locale;
  onClick: () => void;
}) {
  const { lit, ms, last, review } = nodeKind(day);
  const Icon = nodeIcon(day);
  const isJust = just?.day === day.day;
  return (
    <button
      type="button"
      data-day={day.day}
      data-testid={`day-${day.day}`}
      data-state={day.state}
      className={cn(
        "road-un",
        `st-${lit ? "lit" : day.state === "skipped" ? "done" : day.state}`,
        lit && "lit",
        last && "trophy",
        ms && "msn",
        review && "review",
        selected && "sel",
        day.state === "skipped" && "skip",
        day.state === "done" && day.mastered && "mst",
        isJust && "just",
        isJust && just?.allDone && "arrive",
        shaken && "shake",
      )}
      style={{ top, left: `calc(50% + ${x}px)` }}
      aria-label={fill(t(locale, "map.aria.node"), {
        n: day.day,
        title: day.title,
        total: day.items.length,
        state: fill(t(locale, stateKey(day)), { x: day.done, y: day.items.length }),
      })}
      aria-pressed={day.state === "locked" ? undefined : selected}
      onClick={onClick}
    >
      {lit && (
        <span className="road-un-bub">
          {t(locale, day.done ? "map.resume" : "map.begin")}
          <small>{ms ? t(locale, "map.msCheck") : fill(t(locale, "map.itemsOf"), { x: day.done, y: day.items.length })}</small>
        </span>
      )}
      {lit && <Ring total={day.items.length} done={day.done} />}
      <span className="road-un-c">
        <Icon className={ms ? "size-10" : last ? "size-[34px]" : "size-[30px]"} aria-hidden />
      </span>
      {ms && <span className="road-un-cap">{fill(t(locale, "map.capMilestone"), { m: day.milestone ?? 1 })}</span>}
      {last && <span className="road-un-cap">{t(locale, "map.capCheck")}</span>}
      {review && <span className="road-un-cap">{t(locale, "map.capReview")}</span>}
    </button>
  );
}
