"use client";

import "@/components/road/road.css";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { toast } from "sonner";
import {
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flag,
  Flame,
  List,
  Lock,
  Minus,
  Play,
  Repeat,
  SkipForward,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import type { MapDay, RoadMapData, TodayView } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { loadRoadMapUnitAction } from "@/components/road/actions";
import { DayCard, tierClass, tierLabel, topicName, UnitPicker } from "./day-map-parts";
import { ROAD_DAY_JUST_KEY, type DayJust } from "@/components/road/road-node";
import { PaceChip } from "@/components/road/pace-card";
import { Ring } from "@/components/road/road-parts";
import { revealOnOpen } from "@/components/road/helpers";

const ZIG = [0, 44, 72, 44, 0, -44, -72, -44];

const subscribeWide = (cb: () => void) => {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", cb);
  return () => query.removeEventListener("change", cb);
};
const useWide = () =>
  useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false,
  );

function readJustOnce(): DayJust | null {
  try {
    const raw = sessionStorage.getItem(ROAD_DAY_JUST_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(ROAD_DAY_JUST_KEY);
    return JSON.parse(raw) as DayJust;
  } catch {
    return null;
  }
}

export function DayMap({ map, today, locale }: { map: RoadMapData; today: TodayView; locale: Locale }) {
  const wide = useWide();
  const [unitNo, setUnitNo] = useState(map.unit);
  const [cache, setCache] = useState<Record<number, MapDay[]>>({ [map.unit]: map.days });
  const [picker, setPicker] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [just, setJust] = useState<DayJust | null>(null);
  const [shaken, setShaken] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    setCache({ [map.unit]: map.days });
  }, [map]);

  useLayoutEffect(() => {
    const top = topRef.current;
    if (top) rootRef.current?.style.setProperty("--rtop-h", `${top.offsetHeight}px`);
  });

  useEffect(() => {
    const side = sideRef.current;
    const root = rootRef.current;
    if (!side || !root) return;
    const place = () => {
      const below = (topRef.current?.offsetHeight ?? 56) + 16;
      root.style.setProperty("--rside-top", `${Math.min(below, window.innerHeight - side.offsetHeight - 16)}px`);
    };
    place();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    watch?.observe(side);
    window.addEventListener("resize", place);
    return () => {
      watch?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || selected == null || wide) return;
      const no = selected;
      setSelected(null);
      rootRef.current?.querySelector<HTMLElement>(`[data-day="${no}"]`)?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, wide]);

  useEffect(() => {
    const info = readJustOnce();
    if (!info) return;
    setJust(info);
    const day = cache[map.currentUnit]?.find((d) => d.day === info.day);
    const item = day?.items.find((i) => i.key === info.key);
    if (info.allDone)
      toast(fill(t(locale, "map.toastDay"), { d: info.day }), { description: fill(t(locale, "map.toastDayBody"), { n: map.current }) });
    else if (day && item)
      toast(fill(t(locale, "map.toastItem"), { item: item.title }), {
        description: fill(t(locale, "map.toastItemBody"), { d: info.day, x: day.done, y: day.items.length }),
      });
    setTimeout(() => setJust(null), 2600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hrefs: Record<string, string> = {};
  for (const item of today.items) if (item.href) hrefs[item.key] = item.href;
  const nextItem = today.items[today.next] ?? null;
  const left = curDay ? curDay.items.length - curDay.done : 0;

  const onNode = (day: MapDay) => {
    if (day.state === "locked") {
      setShaken(day.day);
      setTimeout(() => setShaken(null), 450);
      toast(fill(t(locale, "map.lockedToast"), { n: map.current }), {
        description: curDay ? fill(t(locale, "map.lockedLeft"), { n: left }) : undefined,
      });
      return;
    }
    setSelected(day.day);
  };

  const selDay = selected != null ? (days?.find((d) => d.day === selected && d.state !== "locked") ?? null) : null;
  const panelDay = selDay ?? (map.finished ? null : curDay);
  const nodes: React.ReactNode[] = [];
  let y = 56;
  let popY = 0;
  let pop: React.ReactNode = null;
  days?.forEach((day, i) => {
    const lit = day.state === "current";
    const ms = day.kind === "milestone";
    const last = day.kind === "check";
    const review = day.kind === "review";
    const x = ms ? 0 : ZIG[i % ZIG.length];
    const vis = lit ? "lit" : day.state === "skipped" ? "done" : day.state;
    const Icon =
      ms || last
        ? Trophy
        : review
          ? Repeat
          : day.state === "done" || day.state === "skipped"
            ? Check
            : day.state === "locked"
              ? Lock
              : Star;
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
    const state = t(
      locale,
      day.state === "skipped" ? "map.aria.skipped" : day.state === "done" ? "map.aria.done" : lit ? "map.aria.current" : "map.aria.locked",
    );
    const isJust = just?.day === day.day;
    nodes.push(
      <button
        key={day.day}
        type="button"
        data-day={day.day}
        data-testid={`day-${day.day}`}
        data-state={day.state}
        className={cn(
          "road-un",
          `st-${vis}`,
          lit && "lit",
          last && "trophy",
          ms && "msn",
          review && "review",
          selDay?.day === day.day && "sel",
          day.state === "skipped" && "skip",
          day.state === "done" && day.mastered && "mst",
          isJust && "just",
          isJust && just?.allDone && "arrive",
          shaken === day.day && "shake",
        )}
        style={{ top: y, left: `calc(50% + ${x}px)` }}
        aria-label={fill(t(locale, "map.aria.node"), {
          n: day.day,
          title: day.title,
          total: day.items.length,
          state: fill(state, { x: day.done, y: day.items.length }),
        })}
        aria-pressed={day.state === "locked" ? undefined : selDay?.day === day.day}
        onClick={() => onNode(day)}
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
      </button>,
    );
    if (!wide && selDay?.day === day.day) {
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
          <DayCard
            map={map}
            day={day}
            unit={unit}
            hrefs={hrefs}
            panel={false}
            locale={locale}
            onClose={() => {
              setSelected(null);
              rootRef.current?.querySelector<HTMLElement>(`[data-day="${day.day}"]`)?.focus();
            }}
          />
        </div>
      );
    }
    y += ms ? 170 : last ? 150 : lit ? 120 : review ? 124 : 92;
  });

  const nextUnit = unitNo < map.units.length ? map.units[unitNo] : null;
  const listLink = (
    <Link href="/ielts/plan/week" className="btn ghost">
      <List className="size-4" aria-hidden />
      {t(locale, "map.list")}
    </Link>
  );
  const curMs = map.milestones.find((m) => m.unit >= map.currentUnit) ?? map.milestones[map.milestones.length - 1];
  const msFrom = curMs.m === 1 ? 1 : map.milestones[curMs.m - 2].day + 1;
  const msPct = Math.max(0, Math.min(100, Math.round(((Math.min(map.current, map.total) - msFrom) / (curMs.day - msFrom + 1)) * 100)));
  const met = map.finished || map.pace.reached;
  const unitLine =
    unit.state === "future"
      ? fill(t(locale, "map.unitFuture"), { y: unit.total })
      : unit.state === "skipped"
        ? t(locale, "map.unitSkipped")
        : unit.mastered
          ? t(locale, "exam.unitMastered")
          : fill(t(locale, unit.state === "past" ? "map.unitPast" : "map.unitProgress"), { x: unit.done, y: unit.total });
  const band = today.band != null ? today.band.toFixed(1) : null;

  return (
    <div className="road" ref={rootRef} data-testid="day-map">
      <h1 className="sr">{t(locale, "map.title")}</h1>
      <div className="rtop" ref={topRef}>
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
                <Link href="/ielts/diagnostic" className="underline">
                  {t(locale, "band.doSurvey")}
                </Link>
              </>
            )}
          </span>
          <span className="rms">
            <span className="rms-t">{fill(t(locale, "map.milestoneLine"), { m: curMs.m, u: map.currentUnit, n: curMs.unit })}</span>
            <span
              className="rbar"
              role="progressbar"
              aria-valuenow={msPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={fill(t(locale, "map.milestoneBar"), { m: curMs.m })}
            >
              <i style={{ width: `${Math.max(msPct, 3)}%` }} />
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

      <div className="rwrap">
        <div className="rcol">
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
              <button type="button" className="ubn-m" onClick={() => setPicker((p) => !p)} aria-expanded={picker} data-testid="unit-banner">
                <small>{fill(t(locale, "map.unitTag"), { n: unit.unit, tier: tierLabel(locale, unit.tier) })}</small>
                <b>{topicName(locale, unit)}</b>
                <span>
                  {unitLine}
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

          {days ? (
            <div
              className={cn("umap", tierClass(unit.tier), pop ? "has-pop" : "")}
              style={{ height: Math.max(y + 10, popY + (pop ? 460 : 0)) }}
              data-testid="road-map"
            >
              {nodes}
              {pop && (
                <>
                  <div
                    className="upop-s"
                    onClick={() => {
                      const no = selected;
                      setSelected(null);
                      if (no != null) rootRef.current?.querySelector<HTMLElement>(`[data-day="${no}"]`)?.focus();
                    }}
                  />
                  {pop}
                </>
              )}
            </div>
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
            {listLink}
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
                const on = d.dot === "done";
                const now = d.dot === "now";
                return (
                  <li key={d.day} className={cn(on && "on", now && "now")}>
                    <span>
                      {on ? (
                        <Flame className="size-3.5" aria-hidden />
                      ) : now ? (
                        <Target className="size-3.5" aria-hidden />
                      ) : d.dot === "skipped" ? (
                        <SkipForward className="size-3.5" aria-hidden />
                      ) : (
                        <Minus className="size-3.5" aria-hidden />
                      )}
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
                      <Link href="/ielts/diagnostic" className="block text-base underline">
                        {t(locale, "band.doSurvey")}
                      </Link>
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
                <b>{fill(t(locale, "map.msTitle"), { m: curMs.m, b: curMs.band.toFixed(1) })}</b>
                <span>{fill(t(locale, "map.msUnits"), { u: map.currentUnit, n: curMs.unit })}</span>
              </div>
              <span className="rbar">
                <i style={{ width: `${Math.max(msPct, 3)}%` }} />
              </span>
              <small>
                {map.finished
                  ? t(locale, "map.msAll")
                  : fill(t(locale, "map.msAfter"), { d: curMs.day, n: Math.max(0, curMs.day - map.current) })}
              </small>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
