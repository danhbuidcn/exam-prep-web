"use client";

import type { ReactNode } from "react";
import { Trophy } from "lucide-react";
import type { MapDay, MapUnit, RoadMapData } from "@exam-prep/core";
import type { DayJust } from "@/entities/learning-road";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { DayCard, tierClass } from "./day-map-parts";
import { nodeKind, RoadNode, ZIG } from "./road-node";

export function RoadPath({
  map,
  days,
  unit,
  wide,
  selected,
  just,
  shaken,
  hrefs,
  locale,
  onNode,
  onClosePop,
}: {
  map: RoadMapData;
  days: MapDay[];
  unit: MapUnit;
  wide: boolean;
  selected: number | null;
  just: DayJust | null;
  shaken: number | null;
  hrefs: Record<string, string>;
  locale: Locale;
  onNode: (day: MapDay) => void;
  onClosePop: (dayNo: number) => void;
}) {
  const nodes: ReactNode[] = [];
  let y = 56;
  let popY = 0;
  let pop: ReactNode = null;
  days.forEach((day, i) => {
    const { lit, ms, last, review } = nodeKind(day);
    const x = ms ? 0 : ZIG[i % ZIG.length];
    const mo = ms ? map.milestones[(day.milestone ?? 1) - 1] : null;
    if (mo) {
      nodes.push(
        <div key={`ms-${day.day}`} className="msdiv" style={{ top: y - 6 }}>
          <span>
            <Trophy className="size-3.5" aria-hidden />
            {fill(t(locale, "map.msDivider"), { m: mo.m, b: mo.band.toFixed(1) })}
          </span>
        </div>,
      );
      y += 46;
    }
    if (lit) y += 76;
    nodes.push(
      <RoadNode
        key={day.day}
        day={day}
        top={y}
        x={x}
        selected={selected === day.day}
        just={just}
        shaken={shaken === day.day}
        locale={locale}
        onClick={() => onNode(day)}
      />,
    );
    if (!wide && selected === day.day) {
      popY = y + (ms ? 150 : lit ? 112 : 96);
      pop = (
        <div
          className="upop"
          style={{ top: popY }}
          role="dialog"
          aria-labelledby="rsh-t"
          tabIndex={-1}
          ref={(el) => el?.focus({ preventScroll: true })}
        >
          <span className="upop-ar" style={{ left: `calc(50% + ${x}px)` }} />
          <DayCard map={map} day={day} unit={unit} hrefs={hrefs} panel={false} locale={locale} onClose={() => onClosePop(day.day)} />
        </div>
      );
    }
    y += ms ? 170 : last ? 150 : lit ? 120 : review ? 124 : 92;
  });

  return (
    <div
      className={cn("umap", tierClass(unit.tier), pop ? "has-pop" : "")}
      style={{ height: Math.max(y + 10, popY + (pop ? 460 : 0)) }}
      data-testid="road-map"
    >
      {nodes}
      {pop && (
        <>
          <div className="upop-s" onClick={() => selected != null && onClosePop(selected)} />
          {pop}
        </>
      )}
    </div>
  );
}
