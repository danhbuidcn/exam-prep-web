"use client";

import "./road.css";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  List,
  Lock,
  Minus,
  Repeat,
  Star,
  Target,
  Trophy,
  X,
} from "lucide-react";
import type { RetryFocus, RoadStep, RoadView, StepRef } from "@exam-prep/core";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { loadRoadUnitAction, skipDiagnosticAction } from "../api/road-actions";
import { focusList, revealOnOpen, stepName, TIER_CLASS, tierName, unitFocus, type TierCode } from "../model/road-helpers";
import { ROAD_JUST_KEY, ROAD_MILESTONE_KEY } from "../model/road-node";
import { Ring, StepBody } from "./road-parts";

export type RoadJust = {
  step: StepRef;
  stepComplete: boolean;
  opened: StepRef | null;
  firstToday: boolean;
  streak: number;
  stepDone: number;
  stepTotal: number;
  itemTitle: string;
};
export type RoadMilestoneJust = { m: number; passed: boolean; focus: RetryFocus; nextUnit: number | null };

const ZIG = [0, 44, 72, 44, 0, -44, -72, -44];

const subscribeWide = (cb: () => void) => {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", cb);
  return () => query.removeEventListener("change", cb);
};
function useWide() {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false,
  );
}

function readOnce<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    sessionStorage.removeItem(key);
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function RoadMap({ road, locale }: { road: RoadView; locale: Locale }) {
  const router = useRouter();
  const wide = useWide();
  const [unitKey, setUnitKey] = useState(road.current.key);
  const [cache, setCache] = useState<Record<string, RoadStep[]>>({ [road.current.key]: road.current.steps });
  const [picker, setPicker] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [just, setJust] = useState<RoadJust | null>(null);
  const [milestoneJust, setMilestoneJust] = useState<RoadMilestoneJust | null>(null);
  const [shaken, setShaken] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const topRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    setCache((old) => ({ ...old, [road.current.key]: road.current.steps }));
  }, [road]);

  const { header } = road;
  const position = Math.max(
    0,
    road.units.findIndex((u) => u.key === unitKey),
  );
  const unitInfo = road.units[position];
  const unit = unitInfo.index;
  const steps = cache[unitInfo.key] ?? null;
  const currentUnit = road.current.index;
  const currentPosition = road.units.findIndex((u) => u.key === road.current.key);
  const current = road.current.steps.find((s) => s.state === "current") ?? null;
  const topic = unitInfo.topic;
  const tier = unitInfo.tier as TierCode;

  useLayoutEffect(() => {
    const top = topRef.current;
    if (top) rootRef.current?.style.setProperty("--rtop-h", `${top.offsetHeight}px`);
  });

  useEffect(() => {
    const graded = readOnce<RoadMilestoneJust>(ROAD_MILESTONE_KEY);
    if (graded) {
      setMilestoneJust(graded);
      const band = road.milestones[graded.m - 1]?.band.toFixed(1) ?? "";
      if (graded.passed)
        toast(fill(t(locale, "road.msPassCard"), { m: graded.m, b: band }), { description: milestonePassBody(locale, graded) });
      else
        toast(t(locale, "road.msFailCard"), {
          description: fill(t(locale, "road.msFailBody"), { list: focusList(locale, graded.focus), m: graded.m }),
        });
    }
    const info = readOnce<RoadJust>(ROAD_JUST_KEY);
    if (!info) return;
    setJust(info);
    const name = stepName(locale, info.step);
    if (info.stepComplete) {
      const opened = info.opened
        ? fill(t(locale, "road.toastOpened"), { step: stepName(locale, info.opened) })
        : t(locale, "road.toastUnitDone");
      toast(fill(t(locale, "road.toastStepDone"), { step: name }), { description: opened });
    } else if (info.firstToday) {
      toast(t(locale, "road.toastGoal"), {
        description: fill(t(locale, "road.toastGoalBody"), { n: info.streak, k: info.stepTotal - info.stepDone, step: name }),
      });
    } else {
      toast(fill(t(locale, "road.toastItem"), { item: info.itemTitle }), {
        description: fill(t(locale, "road.toastItemBody"), { step: name, x: info.stepDone, y: info.stepTotal }),
      });
    }
    setTimeout(() => setJust(null), 2600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (scrolled.current) return;
    const target =
      rootRef.current?.querySelector<HTMLElement>(".road-un.lit") ?? rootRef.current?.querySelector<HTMLElement>(".road-un.just");
    if (!target) return;
    scrolled.current = true;
    revealOnOpen(target);
  }, [steps]);

  const goUnit = useCallback(
    (next: number) => {
      const key = road.units[Math.max(0, Math.min(road.units.length - 1, next))].key;
      setPicker(false);
      setSelected(null);
      setUnitKey(key);
      if (!cache[key]) {
        startTransition(async () => {
          const loaded = await loadRoadUnitAction(key);
          if (loaded) setCache((old) => ({ ...old, [key]: loaded }));
          else toast.error(t(locale, "road.error"));
        });
      }
    },
    [cache, locale, road.units],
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
    if (step.redo && step.milestone) {
      toast(fill(t(locale, "road.redoToast"), { m: step.milestone }), { description: t(locale, "road.redoToastBody") });
      return;
    }
    if (step.state === "locked" && step.type === "milestone" && step.milestone) {
      setShaken(step.no);
      setTimeout(() => setShaken(null), 450);
      toast(fill(t(locale, "road.msLockedToast"), { m: step.milestone, u: unit }));
      return;
    }
    if (step.state === "locked") {
      setShaken(step.no);
      setTimeout(() => setShaken(null), 450);
      const waiting = current ?? step;
      toast(fill(t(locale, "road.lockedToast"), { step: stepName(locale, waiting) }), {
        description: current ? fill(t(locale, "road.lockedLeft"), { n: current.total - current.done }) : undefined,
      });
      return;
    }
    setSelected(step.no);
  };

  const selNo = selected ?? (wide ? (unit === currentUnit ? (current?.no ?? null) : null) : null);
  const selStep = selNo != null ? (steps?.find((s) => s.no === selNo && s.state !== "locked") ?? null) : null;
  const nodes: React.ReactNode[] = [];
  let y = 56;
  let popY = 0;
  let popNode: React.ReactNode = null;
  steps?.forEach((step, i) => {
    const lit = step.state === "current";
    const trophy = step.type === "milestone";
    const x = trophy ? 0 : ZIG[i % ZIG.length];
    const last = step.type === "check";
    const review = step.type === "review";
    const vis = step.state === "current" ? "lit" : step.state;
    const Icon = step.redo
      ? Repeat
      : trophy || last
        ? Trophy
        : review
          ? Repeat
          : step.state === "done"
            ? Check
            : step.state === "locked"
              ? Lock
              : Star;
    const isJust = just?.step.no === step.no;
    const arrive = just?.stepComplete && just.opened?.no === step.no;
    if (trophy) {
      const ms = road.milestones[(step.milestone ?? 1) - 1];
      nodes.push(
        <div key={`ms-${step.no}`} className="msdiv" style={{ top: y - 6 }}>
          <span>
            <Trophy className="size-3.5" aria-hidden />
            {fill(t(locale, "road.msDivider"), { m: ms.m, b: ms.band.toFixed(1) })}
          </span>
        </div>,
      );
      y += 46;
    }
    const stateText =
      step.state === "done"
        ? t(locale, "road.aria.done")
        : step.state === "current"
          ? fill(t(locale, "road.aria.current"), { x: step.done, y: step.total })
          : t(locale, "road.aria.locked");
    if (lit) y += 76;
    nodes.push(
      <button
        key={step.no}
        type="button"
        data-step={step.no}
        data-testid={`step-${step.no}`}
        data-state={step.state}
        className={cn(
          "road-un",
          `st-${vis}`,
          lit && "lit",
          last && "trophy",
          trophy && "msn",
          step.redo && "retry",
          review && "review",
          selNo === step.no && "sel",
          isJust && "just",
          arrive && "arrive",
          shaken === step.no && "shake",
        )}
        style={{ top: y, left: `calc(50% + ${x}px)` }}
        aria-label={fill(t(locale, "road.aria.step"), {
          name: stepName(locale, step),
          n: step.total,
          state: step.redo ? t(locale, "road.redoCap") : stateText,
        })}
        aria-pressed={step.state === "locked" ? undefined : selNo === step.no}
        onClick={() => onStep(step)}
      >
        {lit && (
          <span className="road-un-bub">
            {t(locale, step.done ? "road.resume" : "road.begin")}
            <small>{trophy ? stepName(locale, step) : fill(t(locale, "road.itemsOf"), { x: step.done, y: step.total })}</small>
          </span>
        )}
        {lit && <Ring total={step.total} done={step.done} />}
        <span className="road-un-c">
          <Icon className={trophy ? "size-10" : last ? "size-[34px]" : "size-[30px]"} aria-hidden />
        </span>
        {trophy && <span className="road-un-cap">{step.redo ? t(locale, "road.redoCap") : stepName(locale, step)}</span>}
        {last && <span className="road-un-cap">{stepName(locale, step)}</span>}
        {review && <span className="road-un-cap">{t(locale, "road.stepReview").split(" ")[0]}</span>}
      </button>,
    );
    if (!wide && selStep?.no === step.no) {
      popY = y + (trophy ? 150 : lit ? 112 : 96);
      popNode = (
        <div
          className="upop"
          style={{ top: popY }}
          role="dialog"
          aria-labelledby="rsh-t"
          tabIndex={-1}
          ref={(el) => el?.focus({ preventScroll: true })}
        >
          <span className="upop-ar" style={{ left: `calc(50% + ${x}px)` }} />
          <StepBody
            step={step}
            next={steps[i + 1] ?? null}
            header={header}
            milestones={road.milestones}
            locale={locale}
            tier={tier}
            unit={unitInfo}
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
    y += trophy ? 170 : last ? 150 : lit ? 120 : review ? 124 : 92;
  });

  const unitState = unitInfo.state;
  const stepsDone = steps ? steps.slice(0, 10).filter((s) => s.state === "done").length : unitInfo.stepsDone;
  const next = road.units[position + 1] ?? null;
  const retry = unitInfo.retry;
  const tierCls = retry ? "u-v" : TIER_CLASS[tier];
  const m = header.milestone;
  const msUnit = road.milestones[m - 1].unit;
  const current10 = road.units[currentPosition]?.stepsDone ?? 0;
  const msPct = header.retrying ? current10 * 10 : Math.min(100, Math.round(((currentUnit - 1 + current10 / 10) / msUnit) * 100));
  const met = header.todayDone > 0;

  const sideStep = selStep ?? (unitInfo.key === road.current.key ? current : null);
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
            <span className="rms-t">
              {header.retrying
                ? fill(t(locale, "road.milestoneRetrying"), { m })
                : fill(t(locale, "road.milestoneLine"), { m, u: currentUnit, n: msUnit })}
            </span>
            <span
              className="rbar"
              role="progressbar"
              aria-valuenow={msPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={fill(t(locale, "road.milestoneBar"), { m })}
            >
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
          {milestoneJust && (
            <section className={cn("rmsb", milestoneJust.passed ? "ok" : "rev")} role="status" data-testid="milestone-card">
              <span className="rmsb-ic">
                {milestoneJust.passed ? <Trophy className="size-6" aria-hidden /> : <Repeat className="size-6" aria-hidden />}
              </span>
              <div className="rmsb-t">
                <b>
                  {milestoneJust.passed
                    ? fill(t(locale, "road.msPassCard"), { m: milestoneJust.m, b: road.milestones[milestoneJust.m - 1].band.toFixed(1) })
                    : t(locale, "road.msFailCard")}
                </b>
                <small>
                  {milestoneJust.passed
                    ? milestonePassBody(locale, milestoneJust)
                    : fill(t(locale, "road.msFailBody"), { list: focusList(locale, milestoneJust.focus), m: milestoneJust.m })}
                </small>
              </div>
              <button type="button" className="ibtn" onClick={() => setMilestoneJust(null)} aria-label={t(locale, "road.close")}>
                <X className="size-[18px]" aria-hidden />
              </button>
            </section>
          )}
          <div className="ubw">
            <div className={cn("ubn", tierCls, unitState === "future" && "fut")}>
              <button
                type="button"
                className="ubn-a"
                onClick={() => goUnit(position - 1)}
                aria-label={t(locale, "road.unitPrev")}
                disabled={position <= 0}
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button type="button" className="ubn-m" onClick={() => setPicker((p) => !p)} aria-expanded={picker} data-testid="unit-banner">
                <small>
                  {retry
                    ? fill(t(locale, "road.retryTag"), { m: retry.m })
                    : fill(t(locale, "road.unitTag"), {
                        n: unit,
                        tier: unitInfo.questionType ? unitFocus(locale, unitInfo) : tierName(locale, tier),
                      })}
                </small>
                <b>{retry ? t(locale, "road.retryTitle") : t(locale, `road.topic.${topic}`)}</b>
                <span>
                  {retry && `${fill(t(locale, "road.retryMissing"), { list: focusList(locale, retry.focus) })} · `}
                  {unitInfo.questionType && `${tierName(locale, tier)} · `}
                  {unitState === "future"
                    ? fill(t(locale, "road.unitFuture"), { y: 10 })
                    : fill(t(locale, unitState === "past" ? "road.unitPast" : "road.unitStepsDone"), { x: stepsDone, y: 10 })}
                  {picker ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
                </span>
              </button>
              <button
                type="button"
                className="ubn-a"
                onClick={() => goUnit(position + 1)}
                aria-label={t(locale, "road.unitNext")}
                disabled={position >= road.units.length - 1}
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
            {picker && <UnitPicker road={road} unitKey={unitInfo.key} locale={locale} onPick={goUnit} />}
          </div>

          {steps ? (
            <div
              className={cn("umap", tierCls, popNode ? "has-pop" : "")}
              style={{ height: Math.max(y + 10, popY + (popNode ? 460 : 0)) }}
              data-testid="road-map"
            >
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

          {next && (
            <>
              <div className="udiv">
                <span>{unitRowName(locale, next)}</span>
              </div>
              <div className="rend">
                <button type="button" className="btn out" onClick={() => goUnit(position + 1)}>
                  {next.state === "future" && <Lock className="size-4" aria-hidden />}
                  {next.retry
                    ? t(locale, next.state === "future" ? "road.previewRetry" : "road.nextRetry")
                    : fill(t(locale, next.state === "future" ? "road.previewBtn" : "road.nextUnitBtn"), { n: next.index })}
                </button>
                <Link href="/ielts/plan/week" className="btn ghost">
                  <List className="size-4" aria-hidden />
                  {t(locale, "road.listBtn")}
                </Link>
              </div>
            </>
          )}
          {!next && (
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
                milestones={road.milestones}
                locale={locale}
                tier={tier}
                unit={unitInfo}
                topic={topic}
                panel
                isCurrent={sideStep.state === "current"}
                current={current}
                onBackToCurrent={() => {
                  if (unitInfo.key !== road.current.key) goUnit(currentPosition);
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
                <small className={met ? "ok" : ""}>
                  {met ? fill(t(locale, "road.todayMetItems"), { n: header.todayDone }) : t(locale, "road.todayAny")}
                </small>
              </div>
            </div>
            <ol className="rday-w">
              {header.last7.map((on, i) => {
                const now = i === 6;
                return (
                  <li key={i} className={cn(on && "on", now && "now")}>
                    <span>
                      {on ? (
                        <Flame className="size-3.5" aria-hidden />
                      ) : now ? (
                        <Target className="size-3.5" aria-hidden />
                      ) : (
                        <Minus className="size-3.5" aria-hidden />
                      )}
                    </span>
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
                <span>{header.retrying ? t(locale, "road.retryUnit") : `${currentUnit}/${msUnit}`}</span>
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

function UnitPicker({
  road,
  unitKey,
  locale,
  onPick,
}: {
  road: RoadView;
  unitKey: string;
  locale: Locale;
  onPick: (position: number) => void;
}) {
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
          const rows = road.units.map((u, position) => ({ u, position })).filter(({ u }) => u.index >= from && u.index <= ms.unit);
          return (
            <li key={ms.m}>
              <ul>
                <li className="upk-g">
                  <span>{fill(t(locale, "road.unitGroup"), { m: ms.m, b: ms.band.toFixed(1) })}</span>
                  <small>{fill(t(locale, "road.unitRange"), { a: from, b: ms.unit })}</small>
                </li>
                {rows.map(({ u, position }) => (
                  <li key={u.key}>
                    <button
                      type="button"
                      className={cn("upk-i", `st-${u.state}`, u.retry && "rev", u.key === unitKey && "on")}
                      onClick={() => onPick(position)}
                      data-unit={u.key}
                    >
                      <span className={cn("upk-d", u.retry ? "u-v" : TIER_CLASS[u.tier as TierCode])}>
                        {u.state === "past" ? (
                          <Check className="size-3.5" aria-hidden />
                        ) : u.state === "current" ? (
                          <Star className="size-3.5" aria-hidden />
                        ) : (
                          <Lock className="size-3.5" aria-hidden />
                        )}
                      </span>
                      <span className="upk-t">
                        <b>{unitRowName(locale, u)}</b>
                        <small>
                          {u.retry ? focusList(locale, u.retry.focus) : `${tierName(locale, u.tier as TierCode)} · ${unitFocus(locale, u)}`}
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

function unitRowName(locale: Locale, unit: RoadView["units"][number]): string {
  return unit.retry
    ? fill(t(locale, "road.retryTag"), { m: unit.retry.m })
    : fill(t(locale, "road.unitRow"), { n: unit.index, topic: t(locale, `road.topic.${unit.topic}`) });
}

function milestonePassBody(locale: Locale, graded: RoadMilestoneJust): string {
  return graded.nextUnit ? fill(t(locale, "road.msPassBody"), { n: graded.m + 1, u: graded.nextUnit }) : t(locale, "road.msPassEnd");
}
