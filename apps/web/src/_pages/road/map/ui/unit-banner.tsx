"use client";

import Link from "next/link";
import { Award, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Flag } from "lucide-react";
import type { MapUnit, RoadMapData } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { tierClass, tierLabel, topicName } from "./day-map-parts";
import { UnitPicker } from "./unit-picker";

function unitLine(unit: MapUnit, locale: Locale) {
  if (unit.state === "future") return fill(t(locale, "map.unitFuture"), { y: unit.total });
  if (unit.state === "skipped") return t(locale, "map.unitSkipped");
  if (unit.mastered) return t(locale, "exam.unitMastered");
  return fill(t(locale, unit.state === "past" ? "map.unitPast" : "map.unitProgress"), { x: unit.done, y: unit.total });
}

export function UnitBanner({
  map,
  unit,
  unitNo,
  picker,
  togglePicker,
  goUnit,
  locale,
}: {
  map: RoadMapData;
  unit: MapUnit;
  unitNo: number;
  picker: boolean;
  togglePicker: () => void;
  goUnit: (no: number) => void;
  locale: Locale;
}) {
  return (
    <>
      <div className="ubw">
        <div className={cn("ubn", tierClass(unit.tier), unit.state === "future" && "fut")}>
          <button
            type="button"
            className="ubn-a"
            onClick={() => goUnit(unitNo - 1)}
            aria-label={t(locale, "map.unitPrev")}
            disabled={unitNo <= 1}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button type="button" className="ubn-m" onClick={togglePicker} aria-expanded={picker} data-testid="unit-banner">
            <small>{fill(t(locale, "map.unitTag"), { n: unit.unit, tier: tierLabel(locale, unit.tier) })}</small>
            <b>{topicName(locale, unit)}</b>
            <span>
              {unitLine(unit, locale)}
              {picker ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
            </span>
          </button>
          <button
            type="button"
            className="ubn-a"
            onClick={() => goUnit(unitNo + 1)}
            aria-label={t(locale, "map.unitNext")}
            disabled={unitNo >= map.units.length}
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
        {picker && <UnitPicker map={map} unit={unitNo} onPick={goUnit} locale={locale} />}
      </div>
      {unit.state === "current" && !unit.mastered && !map.finished && (
        <div className="r7-exb">
          <Link href={`/ielts/plan/exam?unit=${unit.unit}`} className="btn out sm" data-testid="exam-open">
            <Flag className="size-4" aria-hidden />
            {t(locale, "exam.button")}
          </Link>
          <small>{fill(t(locale, "exam.buttonNote"), { q: map.exam.questions, m: map.exam.minutes })}</small>
        </div>
      )}
      {unit.mastered && (
        <p className="r7-mst" data-testid="exam-mastered">
          <Award className="size-4" aria-hidden />
          {t(locale, "exam.mastered")}
        </p>
      )}
    </>
  );
}
