"use client";

import "@/entities/learning-road/ui/road.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { List, Lock } from "lucide-react";
import type { MapDay, RoadMapData, TodayView } from "@exam-prep/core";
import { loadRoadMapUnitAction, revealOnOpen } from "@/entities/learning-road";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { milestoneProgress } from "../model/milestone-progress";
import { useDayJust } from "../model/use-day-just";
import { useRoadJust } from "../model/use-road-just";
import { useSidePlacement } from "../model/use-side-placement";
import { useWide } from "../model/use-wide";
import { DayCard, tierClass, topicName } from "./day-map-parts";
import { GoalCard, TodayCard } from "./map-side-cards";
import { MapTopBar } from "./map-top-bar";
import { RoadPath } from "./road-path";
import { UnitBanner } from "./unit-banner";

export function DayMap({ map, today, locale }: { map: RoadMapData; today: TodayView; locale: Locale }) {
  const wide = useWide();
  const [unitNo, setUnitNo] = useState(map.unit);
  const [cache, setCache] = useState<Record<number, MapDay[]>>({ [map.unit]: map.days });
  const [picker, setPicker] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [shaken, setShaken] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const sideRef = useSidePlacement(rootRef, topRef);
  const scrolled = useRef(false);
  const just = useDayJust(map, cache[map.currentUnit], locale);
  useRoadJust(locale);

  useEffect(() => {
    setCache({ [map.unit]: map.days });
  }, [map]);

  const days = cache[unitNo] ?? null;
  const unit = map.units[unitNo - 1];
  const curDay = cache[map.currentUnit]?.find((d) => d.day === map.current) ?? null;

  useEffect(() => {
    if (scrolled.current) return;
    const target = rootRef.current?.querySelector<HTMLElement>(".road-un.lit");
    if (!target) return;
    scrolled.current = true;
    revealOnOpen(target);
  }, [days]);

  const goUnit = useCallback(
    (next: number) => {
      const target = Math.max(1, Math.min(map.units.length, next));
      setPicker(false);
      setSelected(null);
      setUnitNo(target);
      if (!cache[target]) {
        startTransition(async () => {
          const loaded = await loadRoadMapUnitAction(target);
          if (loaded) setCache((old) => ({ ...old, [target]: loaded }));
          else toast.error(t(locale, "map.error"));
        });
      }
    },
    [cache, locale, map.units.length],
  );

  const closePop = useCallback((no: number) => {
    setSelected(null);
    rootRef.current?.querySelector<HTMLElement>(`[data-day="${no}"]`)?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || selected == null || wide) return;
      closePop(selected);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, wide, closePop]);

  const hrefs: Record<string, string> = {};
  for (const item of today.items) if (item.href) hrefs[item.key] = item.href;

  const onNode = (day: MapDay) => {
    if (day.state === "locked") {
      setShaken(day.day);
      setTimeout(() => setShaken(null), 450);
      toast(fill(t(locale, "map.lockedToast"), { n: map.current }), {
        description: curDay ? fill(t(locale, "map.lockedLeft"), { n: curDay.items.length - curDay.done }) : undefined,
      });
      return;
    }
    setSelected(day.day);
  };

  const selDay = selected != null ? (days?.find((d) => d.day === selected && d.state !== "locked") ?? null) : null;
  const panelDay = selDay ?? (map.finished ? null : curDay);
  const nextUnit = unitNo < map.units.length ? map.units[unitNo] : null;
  const progress = milestoneProgress(map);
  const met = map.finished || map.pace.reached;
  const band = today.band != null ? today.band.toFixed(1) : null;

  return (
    <div className="road" ref={rootRef} data-testid="day-map">
      <h1 className="sr">{t(locale, "map.title")}</h1>
      <MapTopBar map={map} band={band} progress={progress} met={met} locale={locale} barRef={topRef} />

      <div className="rwrap">
        <div className="rcol">
          <UnitBanner
            map={map}
            unit={unit}
            unitNo={unitNo}
            picker={picker}
            togglePicker={() => setPicker((p) => !p)}
            goUnit={goUnit}
            locale={locale}
          />

          {days ? (
            <RoadPath
              map={map}
              days={days}
              unit={unit}
              wide={wide}
              selected={selDay?.day ?? null}
              just={just}
              shaken={shaken}
              hrefs={hrefs}
              locale={locale}
              onNode={onNode}
              onClosePop={closePop}
            />
          ) : (
            <div className={cn("umap", tierClass(unit.tier))} style={{ height: 480 }} aria-busy />
          )}

          {nextUnit && (
            <div className="udiv">
              <span>{fill(t(locale, "map.divider"), { n: nextUnit.unit, topic: topicName(locale, nextUnit) })}</span>
            </div>
          )}
          <div className="rend">
            {nextUnit && (
              <button type="button" className="btn out" onClick={() => goUnit(unitNo + 1)}>
                {nextUnit.state === "future" && <Lock className="size-4" aria-hidden />}
                {fill(t(locale, nextUnit.state === "future" ? "map.preview" : "map.next"), { n: nextUnit.unit })}
              </button>
            )}
            <Link href="/ielts/plan/week" className="btn ghost">
              <List className="size-4" aria-hidden />
              {t(locale, "map.list")}
            </Link>
          </div>
        </div>

        <aside className="rside" ref={sideRef} aria-label={t(locale, "map.sideLabel")} data-testid="map-side">
          {panelDay && (
            <section className="rcard rstep" aria-labelledby="rsp-t" data-testid="map-card">
              <DayCard
                map={map}
                day={panelDay}
                unit={map.units[(days?.some((d) => d.day === panelDay.day) ? unitNo : map.currentUnit) - 1]}
                hrefs={hrefs}
                panel
                locale={locale}
                onBack={() => {
                  goUnit(map.currentUnit);
                  setSelected(null);
                }}
              />
            </section>
          )}
          <TodayCard map={map} today={today} met={met} locale={locale} />
          <GoalCard map={map} band={band} progress={progress} locale={locale} />
        </aside>
      </div>
    </div>
  );
}
