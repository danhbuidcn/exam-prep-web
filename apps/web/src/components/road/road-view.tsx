"use client";

import "./road.css";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Flame, List, Lock, Minus, Repeat, Star, Target, Trophy } from "lucide-react";
import type { RoadStep, RoadView } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { loadRoadUnitAction, skipDiagnosticAction } from "./actions";
import { stepName, TIER_CLASS, tierName, unitFocus, type TierCode } from "./helpers";
import { ROAD_JUST_KEY } from "./road-node";
import { Ring, StepBody } from "./road-parts";

export type RoadJust = { stepNo: number; stepComplete: boolean; openedStepNo: number | null; openedStepType?: "learn" | "review" | "check" | null; firstToday: boolean; streak: number; stepDone: number; stepTotal: number; itemTitle: string };

/** Left offset (px) of each step button, repeating: the path winds around the middle. */
const ZIG = [0, 44, 72, 44, 0, -44, -72, -44];
const MILESTONE_UNITS = [12, 28, 37, 46];

const subscribeWide = (cb: () => void) => {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", cb);
  return () => query.removeEventListener("change", cb);
};
/** True from 1024px: the step details live in the right column instead of under the button. */
function useWide() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 1024px)").matches, () => false);
}

function readJust(): RoadJust | null {
  try {
    const raw = sessionStorage.getItem(ROAD_JUST_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(ROAD_JUST_KEY);
    return JSON.parse(raw) as RoadJust;
  } catch {
    return null;
  }
}

export function RoadMap({ road, locale }: { road: RoadView; locale: Locale }) {
  const router = useRouter();
  const wide = useWide();
  const [unit, setUnit] = useState(road.current.index);
  const [cache, setCache] = useState<Record<number, RoadStep[]>>({ [road.current.index]: road.current.steps });
  const [picker, setPicker] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [just, setJust] = useState<RoadJust | null>(null);
  const [shaken, setShaken] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);

  // A new server snapshot (after finishing an item or skipping the check) replaces what was cached for the current unit.
  useEffect(() => {
    setCache((old) => ({ ...old, [road.current.index]: road.current.steps }));
  }, [road]);

  const { header } = road;
  const unitInfo = road.units[unit - 1];
  const steps = cache[unit] ?? null;
  const currentUnit = road.current.index;
  const current = road.current.steps.find((s) => s.state === "current") ?? null;
  const topic = unitInfo.topic;
  const tier = unitInfo.tier as TierCode;

  useLayoutEffect(() => {
    const top = topRef.current;
    if (top) rootRef.current?.style.setProperty("--rtop-h", `${top.offsetHeight}px`);
  });

  // Back from a take screen: a toast says what happened, the button of the finished step pops.
  useEffect(() => {
    const info = readJust();
    if (!info) return;
    setJust(info);
    const step = road.current.steps.find((s) => s.no === info.stepNo) ?? null;
    const name = step ? stepName(locale, step) : fill(t(locale, "road.stepName"), { n: info.stepNo });
    if (info.stepComplete) {
      const opened = info.openedStepNo ? fill(t(locale, "road.toastOpened"), { step: stepName(locale, { type: info.openedStepType ?? "learn", no: info.openedStepNo }) }) : t(locale, "road.toastUnitDone");
      toast(fill(t(locale, "road.toastStepDone"), { step: name }), { description: opened });
    } else if (info.firstToday) {
      toast(t(locale, "road.toastGoal"), { description: fill(t(locale, "road.toastGoalBody"), { n: info.streak, k: info.stepTotal - info.stepDone, step: name }) });
    } else {
      toast(fill(t(locale, "road.toastItem"), { item: info.itemTitle }), { description: fill(t(locale, "road.toastItemBody"), { step: name, x: info.stepDone, y: info.stepTotal }) });
    }
    // Not cleared on unmount: React StrictMode runs this effect twice in development, and the stored note is read only once.
    setTimeout(() => setJust(null), 2600);
    // Runs once per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Open on the current step.
  useEffect(() => {
    if (scrolled.current) return;
    const target = rootRef.current?.querySelector<HTMLElement>(".road-un.lit") ?? rootRef.current?.querySelector<HTMLElement>(".road-un.just");
    if (!target) return;
    scrolled.current = true;
    const rect = target.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + rect.top - window.innerHeight * 0.36 });
  }, [steps]);

  const goUnit = useCallback(
    (next: number) => {
      const index = Math.max(1, Math.min(road.units.length, next));
      setPicker(false);
      setSelected(null);
      setUnit(index);
      if (!cache[index]) {
        startTransition(async () => {
          const loaded = await loadRoadUnitAction(index);
          if (loaded) setCache((old) => ({ ...old, [index]: loaded }));
          else toast.error(t(locale, "road.error"));
        });
      }
    },
    [cache, locale, road.units.length],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || selected == null || wide) return;
      const no = selected;
      setSelected(null);
      rootRef.current?.querySelector<HTMLElement>(`[data-step="${no}"]`)?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, wide]);

  const skipDiagnostic = () => {
    startTransition(async () => {
      if (await skipDiagnosticAction()) {
        toast(t(locale, "road.skipped"), { description: t(locale, "road.skippedBody") });
        router.refresh();
      } else toast.error(t(locale, "road.error"));
    });
  };

  const onStep = (step: RoadStep) => {
    if (step.state === "locked") {
      setShaken(step.no);
      setTimeout(() => setShaken(null), 450);
      const waiting = current ?? step;
      toast(fill(t(locale, "road.lockedToast"), { step: stepName(locale, waiting) }), { description: current ? fill(t(locale, "road.lockedLeft"), { n: current.total - current.done }) : undefined });
      return;
    }
    setSelected(step.no);
  };

  // Map layout: y of each button, plus the popover under the selected one (< 1024).
  const selNo = selected ?? (wide ? (unit === currentUnit ? (current?.no ?? null) : null) : null);
  const selStep = selNo != null ? (steps?.find((s) => s.no === selNo && s.state !== "locked") ?? null) : null;
  const nodes: React.ReactNode[] = [];
  let y = 56;
  let popY = 0;
  let popNode: React.ReactNode = null;
  steps?.forEach((step, i) => {
    const lit = step.state === "current";
    const x = ZIG[i % ZIG.length];
    const last = step.type === "check";
    const review = step.type === "review";
    const vis = step.state === "current" ? "lit" : step.state;
    const Icon = last ? Trophy : review ? Repeat : step.state === "done" ? Check : step.state === "locked" ? Lock : Star;
    const isJust = just?.stepNo === step.no;
    const arrive = just?.stepComplete && just.openedStepNo === step.no;
    const stateText =
      step.state === "done" ? t(locale, "road.aria.done") : step.state === "current" ? fill(t(locale, "road.aria.current"), { x: step.done, y: step.total }) : t(locale, "road.aria.locked");
    if (lit) y += 76;
    nodes.push(
      <button
        key={step.no}
        type="button"
        data-step={step.no}
        data-testid={`step-${step.no}`}
        data-state={step.state}
        className={cn("road-un", `st-${vis}`, lit && "lit", last && "trophy", review && "review", selNo === step.no && "sel", isJust && "just", arrive && "arrive", shaken === step.no && "shake")}
        style={{ top: y, left: `calc(50% + ${x}px)` }}
        aria-label={fill(t(locale, "road.aria.step"), { name: stepName(locale, step), n: step.total, state: stateText })}
        aria-pressed={step.state === "locked" ? undefined : selNo === step.no}
        onClick={() => onStep(step)}
      >
        {lit && (
          <span className="road-un-bub">
            {t(locale, step.done ? "road.resume" : "road.begin")}
            <small>{fill(t(locale, "road.itemsOf"), { x: step.done, y: step.total })}</small>
          </span>
        )}
        {lit && <Ring total={step.total} done={step.done} />}
        <span className="road-un-c">
          <Icon className={last ? "size-[34px]" : "size-[30px]"} aria-hidden />
        </span>
        {last && <span className="road-un-cap">{t(locale, "road.stepCheck")}</span>}
        {review && <span className="road-un-cap">{t(locale, "road.stepReview").split(" ")[0]}</span>}
      </button>,
    );
    if (!wide && selStep?.no === step.no) {
      popY = y + (lit ? 112 : 96);
      popNode = (
        <div className="upop" style={{ top: popY }} role="dialog" aria-labelledby="rsh-t" tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })}>
          <span className="upop-ar" style={{ left: `calc(50% + ${x}px)` }} />
          <StepBody
            step={step}
            next={steps[i + 1] ?? null}
            header={header}
            locale={locale}
            tier={tier}
            unit={unit}
            topic={topic}
            panel={false}
            isCurrent={step.state === "current"}
            current={current}
            onClose={() => {
              setSelected(null);
              rootRef.current?.querySelector<HTMLElement>(`[data-step="${step.no}"]`)?.focus();
            }}
            onSkipDiagnostic={skipDiagnostic}
          />
        </div>
      );
    }
    y += last ? 150 : lit ? 120 : review ? 124 : 92;
  });

  const unitState = unitInfo.state;
  const stepsDone = steps ? steps.filter((s) => s.state === "done").length : unitInfo.stepsDone;
  const nextUnit = unit < road.units.length ? unit + 1 : null;
  const tierCls = TIER_CLASS[tier];
  const m = header.milestone;
  const msUnit = MILESTONE_UNITS[m - 1];
  const msPct = Math.min(100, Math.round(((currentUnit - 1 + road.units[currentUnit - 1].stepsDone / 10) / msUnit) * 100));
  const met = header.todayDone > 0;

  const sideStep = selStep ?? (unit === currentUnit ? current : null);
  const sideIndex = sideStep && steps ? steps.findIndex((s) => s.no === sideStep.no) : -1;

  return (
    <div className="road" ref={rootRef} data-testid="road">
      <h1 className="sr">{t(locale, "road.title")}</h1>
      <div className="rtop" ref={topRef}>
        <div className="rtop-in">
          <span className="rband" title={t(locale, "road.bandTitle")}>
            <Target className="size-4" aria-hidden />
            <b>{header.band.toFixed(1)}</b>
            <span className="arr">→</span>
            {header.target.toFixed(1)}
          </span>
          <span className="rms">
            <span className="rms-t">{fill(t(locale, "road.milestoneLine"), { m, u: currentUnit, n: msUnit })}</span>
            <span className="rbar" role="progressbar" aria-valuenow={msPct} aria-valuemin={0} aria-valuemax={100} aria-label={fill(t(locale, "road.milestoneBar"), { m })}>
              <i style={{ width: `${Math.max(msPct, 3)}%` }} />
            </span>
          </span>
          <span className="stat fl" title={t(locale, "road.streakTitle")} data-testid="road-streak">
            <Flame className="size-4" aria-hidden />
            {header.streak}
          </span>
          <span className={cn("rtoday", met && "ok")} data-testid="road-today">
            {met ? (
              <>
                <Check className="size-3.5" aria-hidden />
                {t(locale, "road.todayMet")}
              </>
            ) : (
              t(locale, "road.todayGoalPlain")
            )}
          </span>
        </div>
      </div>

      <div className="rwrap">
        <div className="rcol">
          <div className="ubw">
            <div className={cn("ubn", tierCls, unitState === "future" && "fut")}>
              <button type="button" className="ubn-a" onClick={() => goUnit(unit - 1)} aria-label={t(locale, "road.unitPrev")} disabled={unit <= 1}>
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button type="button" className="ubn-m" onClick={() => setPicker((p) => !p)} aria-expanded={picker} data-testid="unit-banner">
                {/* Format units name their main question type on top and the tier at the bottom (F11). */}
                <small>{fill(t(locale, "road.unitTag"), { n: unit, tier: unitInfo.questionType ? unitFocus(locale, unitInfo) : tierName(locale, tier) })}</small>
                <b>{t(locale, `road.topic.${topic}`)}</b>
                <span>
                  {unitInfo.questionType && `${tierName(locale, tier)} · `}
                  {unitState === "future"
                    ? fill(t(locale, "road.unitFuture"), { y: 10 })
                    : fill(t(locale, unitState === "past" ? "road.unitPast" : "road.unitStepsDone"), { x: stepsDone, y: 10 })}
                  {picker ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
                </span>
              </button>
              <button type="button" className="ubn-a" onClick={() => goUnit(unit + 1)} aria-label={t(locale, "road.unitNext")} disabled={unit >= road.units.length}>
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
            {picker && <UnitPicker road={road} unit={unit} locale={locale} onPick={goUnit} />}
          </div>

          {steps ? (
            <div className={cn("umap", tierCls, popNode ? "has-pop" : "")} style={{ height: Math.max(y + 10, popY + (popNode ? 460 : 0)) }} data-testid="road-map">
              {nodes}
              {popNode && (
                <>
                  <div
                    className="upop-s"
                    onClick={() => {
                      const no = selected;
                      setSelected(null);
                      if (no != null) rootRef.current?.querySelector<HTMLElement>(`[data-step="${no}"]`)?.focus();
                    }}
                  />
                  {popNode}
                </>
              )}
            </div>
          ) : (
            <div className={cn("umap", tierCls)} style={{ height: 480 }} aria-busy />
          )}

          {nextUnit && (
            <>
              <div className="udiv">
                <span>{fill(t(locale, "road.unitRow"), { n: nextUnit, topic: t(locale, `road.topic.${road.units[nextUnit - 1].topic}`) })}</span>
              </div>
              <div className="rend">
                <button type="button" className="btn out" onClick={() => goUnit(nextUnit)}>
                  {road.units[nextUnit - 1].state === "future" && <Lock className="size-4" aria-hidden />}
                  {fill(t(locale, road.units[nextUnit - 1].state === "future" ? "road.previewBtn" : "road.nextUnitBtn"), { n: nextUnit })}
                </button>
                <Link href="/ielts/plan/week" className="btn ghost">
                  <List className="size-4" aria-hidden />
                  {t(locale, "road.listBtn")}
                </Link>
              </div>
            </>
          )}
          {!nextUnit && (
            <div className="rend">
              <Link href="/ielts/plan/week" className="btn ghost">
                <List className="size-4" aria-hidden />
                {t(locale, "road.listBtn")}
              </Link>
            </div>
          )}
        </div>

        <aside className="rside" aria-label={t(locale, "road.sideLabel")} data-testid="road-side">
          {sideStep && (
            <section className="rcard rstep" aria-labelledby="rsp-t">
              <StepBody
                step={sideStep}
                next={steps && sideIndex >= 0 ? (steps[sideIndex + 1] ?? null) : null}
                header={header}
                locale={locale}
                tier={tier}
                unit={unit}
                topic={topic}
                panel
                isCurrent={sideStep.state === "current"}
                current={current}
                onBackToCurrent={() => {
                  if (unit !== currentUnit) goUnit(currentUnit);
                  setSelected(null);
                }}
                onSkipDiagnostic={skipDiagnostic}
              />
            </section>
          )}
          <section className="rcard rday">
            <div className="rday-h">
              <span className="rday-f">
                <Flame className="size-[22px]" aria-hidden />
              </span>
              <div>
                <b>{fill(t(locale, "road.streakDays"), { n: header.streak })}</b>
                <small className={met ? "ok" : ""}>{met ? fill(t(locale, "road.todayMetItems"), { n: header.todayDone }) : t(locale, "road.todayAny")}</small>
              </div>
            </div>
            <ol className="rday-w">
              {header.last7.map((on, i) => {
                const now = i === 6;
                return (
                  <li key={i} className={cn(on && "on", now && "now")}>
                    <span>{on ? <Flame className="size-3.5" aria-hidden /> : now ? <Target className="size-3.5" aria-hidden /> : <Minus className="size-3.5" aria-hidden />}</span>
                    <small>{now ? t(locale, "road.todayShort") : t(locale, `weekday.${(header.weekday + i + 1) % 7}`)}</small>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="rcard rgoalc">
            <div className="rgc-h">
              <div>
                <small>{t(locale, "road.predicted")}</small>
                <b className="rbig">
                  {header.band.toFixed(1)} <span>→ {header.target.toFixed(1)}</span>
                </b>
              </div>
              <span className="rtro-s">
                <Trophy className="size-5" aria-hidden />
              </span>
            </div>
            {header.estimated ? (
              <p className="rmut">{t(locale, "road.noBand")}</p>
            ) : (
              <ul className="rsk2">
                {(["l", "r", "w", "s"] as const).map((skill) => (
                  <li key={skill} className={`k-${skill}`}>
                    <span>{t(locale, `skill.${skill}`)}</span>
                    <b>{header.bands[skill].toFixed(1)}</b>
                  </li>
                ))}
              </ul>
            )}
            <div className="rgc-m">
              <div className="rgc-mt">
                <b>{fill(t(locale, "road.milestoneTitle"), { m, b: header.milestoneBand.toFixed(1) })}</b>
                <span>
                  {currentUnit}/{msUnit}
                </span>
              </div>
              <span className="rbar">
                <i style={{ width: `${Math.max(msPct, 3)}%` }} />
              </span>
              <small>{fill(t(locale, "road.milestoneAfter"), { u: msUnit, n: Math.max(0, msUnit - currentUnit) })}</small>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function UnitPicker({ road, unit, locale, onPick }: { road: RoadView; unit: number; locale: Locale; onPick: (unit: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const on = box?.querySelector<HTMLElement>(".upk-i.on");
    if (box && on) box.scrollTop = on.offsetTop - box.clientHeight / 2 + on.offsetHeight / 2;
  }, []);
  return (
    <div className="upk" role="region" aria-label={t(locale, "road.unitList")} ref={ref}>
      <ul>
        {road.milestones.map((ms, mi) => {
          const from = mi ? road.milestones[mi - 1].unit + 1 : 1;
          const rows = road.units.filter((u) => u.index >= from && u.index <= ms.unit);
          return (
            <li key={ms.m}>
              <ul>
                <li className="upk-g">
                  <span>{fill(t(locale, "road.unitGroup"), { m: ms.m, b: ms.band.toFixed(1) })}</span>
                  <small>{fill(t(locale, "road.unitRange"), { a: from, b: ms.unit })}</small>
                </li>
                {rows.map((u) => (
                  <li key={u.index}>
                    <button type="button" className={cn("upk-i", `st-${u.state}`, u.index === unit && "on")} onClick={() => onPick(u.index)} data-unit={u.index}>
                      <span className={cn("upk-d", TIER_CLASS[u.tier as TierCode])}>
                        {u.state === "past" ? <Check className="size-3.5" aria-hidden /> : u.state === "current" ? <Star className="size-3.5" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
                      </span>
                      <span className="upk-t">
                        <b>{fill(t(locale, "road.unitRow"), { n: u.index, topic: t(locale, `road.topic.${u.topic}`) })}</b>
                        <small>
                          {tierName(locale, u.tier as TierCode)} · {unitFocus(locale, u)}
                          {u.state === "current" && ` · ${t(locale, "road.unitNow")}`}
                        </small>
                      </span>
                      <span className="upk-n">{u.stepsDone}/10</span>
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

