"use client";

import { useEffect, useRef } from "react";
import { Award, Check, Lock, SkipForward, Star } from "lucide-react";
import type { RoadMapData } from "@exam-prep/core";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { tierClass, tierLabel, topicName } from "./day-map-parts";

export function UnitPicker({
  map,
  unit,
  onPick,
  locale,
}: {
  map: RoadMapData;
  unit: number;
  onPick: (unit: number) => void;
  locale: Locale;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const on = box?.querySelector<HTMLElement>(".upk-i.on");
    if (box && on) box.scrollTop = on.offsetTop - box.clientHeight / 2 + on.offsetHeight / 2;
  }, []);
  return (
    <div className="upk" role="region" aria-label={t(locale, "map.unitList")} ref={ref}>
      <ul>
        {map.milestones.map((ms, mi) => {
          const from = mi ? map.milestones[mi - 1].unit + 1 : 1;
          return (
            <li key={ms.m}>
              <ul>
                <li className="upk-g">
                  <span>{fill(t(locale, "map.unitGroup"), { m: ms.m, b: ms.band.toFixed(1) })}</span>
                  <small>{fill(t(locale, "map.unitRange"), { a: from, b: ms.unit })}</small>
                </li>
                {map.units
                  .filter((u) => u.unit >= from && u.unit <= ms.unit)
                  .map((u) => (
                    <li key={u.unit}>
                      <button
                        type="button"
                        className={cn("upk-i", `st-${u.state === "skipped" ? "past" : u.state}`, u.unit === unit && "on")}
                        onClick={() => onPick(u.unit)}
                        data-unit={u.unit}
                      >
                        <span className={cn("upk-d", tierClass(u.tier), u.mastered && "mst")}>
                          {u.mastered ? (
                            <Award className="size-3.5" aria-hidden />
                          ) : u.state === "past" ? (
                            <Check className="size-3.5" aria-hidden />
                          ) : u.state === "skipped" ? (
                            <SkipForward className="size-3.5" aria-hidden />
                          ) : u.state === "current" ? (
                            <Star className="size-3.5" aria-hidden />
                          ) : (
                            <Lock className="size-3.5" aria-hidden />
                          )}
                        </span>
                        <span className="upk-t">
                          <b>{fill(t(locale, "map.unitRow"), { n: u.unit, topic: topicName(locale, u) })}</b>
                          <small>
                            {tierLabel(locale, u.tier)}
                            {locale === "vi" && ` · ${u.focusVi}`}
                            {u.state === "current" && ` · ${t(locale, "map.unitNow")}`}
                            {u.state === "skipped" && ` · ${t(locale, "map.unitSkippedShort")}`}
                          </small>
                        </span>
                        <span className="upk-n">
                          {u.done}/{u.total}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
