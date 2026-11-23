"use client";

import "../road/road.css";
import "./pron.css";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { AlertCircle, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, List, Lock, NotebookPen, PenLine, Repeat, RotateCcw, Star, Target, Trophy, X } from "lucide-react";
import type { PronPathStep, PronPathView } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { nextName, PRON_HREF, SOUNDS_HREF, stepFull, stepName, unitName } from "./helpers";

/** Left offset (px) of each step button, repeating: the path winds around the middle (as on the learning road). */
const ZIG = [0, 44, 72, 44, 0, -44, -72, -44];

const subscribeWide = (cb: () => void) => {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", cb);
  return () => query.removeEventListener("change", cb);
};
/** True from 1024px: the step details live in the right column instead of under the button. */
function useWide() {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 1024px)").matches, () => false);
}

/** A step of a unit without content yet: shown locked so the learner sees the unit's size. */
function placeholderSteps(unitNo: number, count: number): PronPathStep[] {
  return Array.from({ length: count }, (_, i) => ({
    code: `s${unitNo}-${i + 1}`, unitNo, no: i + 1, kind: i === count - 1 ? "check" : unitNo > 0 && i === 0 ? "review" : "learn",
    titleVi: "", titleEn: "", minutes: 0, cardCount: 0, itemCount: 0, types: [], state: "locked", best: null, last: null,
  }));
}

export function PronPathMap({ view, locale, just: justCode }: { view: PronPathView; locale: Locale; just: string | null }) {
  const wide = useWide();
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const byCode = new Map(view.steps.map((s) => [s.code, s]));
  const current = view.current ? (byCode.get(view.current) ?? null) : null;
  const justStep = justCode ? (byCode.get(justCode) ?? null) : null;
  const just = justStep?.state === "done" ? justStep : null;
  const [unit, setUnit] = useState(() => Math.max(0, Math.min(7, just?.unitNo ?? current?.unitNo ?? view.header.unitNo)));
  const [picker, setPicker] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [shaken, setShaken] = useState<string | null>(null);
  const [popping, setPopping] = useState(Boolean(just));
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);

  const unitInfo = view.units[unit];
  const steps = unitInfo.available ? view.steps.filter((s) => s.unitNo === unit) : placeholderSteps(unit, unitInfo.stepCount);
  const unitState = current ? (unit < current.unitNo ? "past" : unit === current.unitNo ? "current" : "future") : unitInfo.available ? "past" : "future";

  useLayoutEffect(() => {
    const top = topRef.current;
    if (top) rootRef.current?.style.setProperty("--rtop-h", `${top.offsetHeight}px`);
  });

  // Back from a lesson (`?just=<step>`): toast, the finished button pops, the opened one arrives. The parameter is dropped from the address.
  useEffect(() => {
    if (justCode) window.history.replaceState(null, "", PRON_HREF);
    if (!just) return;
    const index = view.steps.findIndex((s) => s.code === just.code);
    const next = view.steps[index + 1] ?? null;
    const name = just.kind === "check" ? tr("pron.unitN", { n: just.unitNo }) : stepName(locale, just);
    toast(tr("pron.toastDone", { step: name }), { description: next ? tr("pron.toastOpened", { step: nextName(locale, just, next) }) : tr("pron.toastPathDone") });
    setTimeout(() => setPopping(false), 2600);
    // Runs once per visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Open on the current step (or the unit-done card).
  useEffect(() => {
    if (scrolled.current) return;
    const target = rootRef.current?.querySelector<HTMLElement>(".pn-sdone") ?? rootRef.current?.querySelector<HTMLElement>(".road-un.lit");
    if (!target) return;
    scrolled.current = true;
    const rect = target.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + rect.top - window.innerHeight * 0.36 });
  }, [unit]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || selected == null || wide) return;
      const code = selected;
      setSelected(null);
      rootRef.current?.querySelector<HTMLElement>(`[data-step="${code}"]`)?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, wide]);

  const goUnit = (next: number) => {
    setPicker(false);
    setSelected(null);
    setUnit(Math.max(0, Math.min(7, next)));
  };

  const onStep = (step: PronPathStep) => {
    if (step.state === "locked") {
      setShaken(step.code);
      setTimeout(() => setShaken(null), 450);
      if (!unitInfo.available) toast(tr("pron.comingToast"));
      else toast(tr("pron.lockedToast", { step: current ? stepName(locale, current) : stepName(locale, step) }), { description: tr("pron.lockedBody") });
      return;
    }
    setSelected(step.code);
  };

  const closePop = () => {
    const code = selected;
    setSelected(null);
    if (code) rootRef.current?.querySelector<HTMLElement>(`[data-step="${code}"]`)?.focus();
  };

  const selCode = selected ?? (wide && current?.unitNo === unit ? current.code : null);
  const selStep = selCode ? (steps.find((s) => s.code === selCode && s.state !== "locked") ?? null) : null;
  const nodes: React.ReactNode[] = [];
  let y = 56;
  let popY = 0;
  let popNode: React.ReactNode = null;
  steps.forEach((step, i) => {
    const lit = step.state === "current";
    const x = ZIG[i % ZIG.length];
    const last = step.kind === "check";
    const review = step.kind === "review";
    const vis = lit ? "lit" : step.state;
    const Icon = last ? Trophy : review ? Repeat : step.state === "done" ? Check : step.state === "locked" ? Lock : Star;
    const isJust = popping && just?.code === step.code;
    const arrive = popping && lit && just != null && view.steps[view.steps.findIndex((s) => s.code === just.code) + 1]?.code === step.code;
    const tried = lit && step.last != null;
    const stateText = step.state === "done" ? tr("pron.aria.done", { n: step.best ?? 0 }) : lit ? tr("pron.aria.current") : tr("pron.aria.locked");
    if (lit) y += 76;
    nodes.push(
      <button
        key={step.code}
        type="button"
        data-step={step.code}
        data-testid={`pn-step-${step.code}`}
        data-state={step.state}
        className={cn("road-un", `st-${vis}`, lit && "lit", last && "trophy", review && "review", selCode === step.code && "sel", isJust && "just", arrive && "arrive", shaken === step.code && "shake")}
        style={{ top: y, left: `calc(50% + ${x}px)` }}
        aria-label={tr("pron.aria.step", { u: step.unitNo, name: unitInfo.available ? stepFull(locale, step) : stepName(locale, step), state: stateText })}
        aria-pressed={step.state === "locked" ? undefined : selCode === step.code}
        onClick={() => onStep(step)}
      >
        {lit && (
          <span className="road-un-bub">
            {tr(tried ? "pron.retry" : "pron.begin")}
            <small>{tried ? tr("pron.lastTry", { n: step.last ?? 0 }) : step.kind === "learn" ? (locale === "en" ? step.titleEn : step.titleVi) : tr("pron.minutes", { n: step.minutes })}</small>
          </span>
        )}
        <span className="road-un-c">
          <Icon className={last ? "size-[34px]" : "size-[30px]"} aria-hidden />
        </span>
        {last && <span className="road-un-cap">{tr("pron.stepCheck")}</span>}
        {review && <span className="road-un-cap">{tr("pron.stepReview")}</span>}
      </button>,
    );
    if (!wide && selStep?.code === step.code) {
      popY = y + (lit ? 112 : 96) + (last || review ? 30 : 0);
      popNode = (
        <div className="upop" style={{ top: popY }} role="dialog" aria-labelledby="pnh-t" tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })}>
          <span className="upop-ar" style={{ left: `calc(50% + ${x}px)` }} />
          <StepBody view={view} step={step} locale={locale} panel={false} onClose={closePop} />
        </div>
      );
    }
    y += last ? 150 : lit ? 120 : review ? 124 : 92;
  });

  const done = steps.filter((s) => s.state === "done").length;
  const unitDone = just?.kind === "check" && just.unitNo === unit && unitInfo.available && done === steps.length;
  const average = unitDone ? Math.round(steps.reduce((a, s) => a + (s.best ?? 0), 0) / steps.length) : 0;
  const nextUnit = unit < 7 ? unit + 1 : null;
  const { header } = view;
  const pct = header.stepsTotal ? Math.round((header.stepsDone / header.stepsTotal) * 100) : 0;
  const sideStep = selStep ?? (current?.unitNo === unit ? current : null);

  return (
    <div className="road pn-road" ref={rootRef} data-testid="pron-path">
      <h1 className="sr">{tr("pron.title")}</h1>
      <div className="rtop" ref={topRef}>
        <div className="rtop-in">
          <span className="pn-pos" data-testid="pn-pos">
            {current ? (
              <>
                <b>{tr("pron.unitN", { n: current.unitNo })}</b> · {tr("pron.stepOf", { x: current.no, y: view.units[current.unitNo].stepCount })}
              </>
            ) : (
              <b>{tr("pron.pathDone")}</b>
            )}
          </span>
          <span className="rms">
            <span className="rms-t">{tr("pron.progress", { u: header.unitsDone, s: header.stepsDone, t: header.stepsTotal })}</span>
            <span className="rbar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={tr("pron.progressBar")}>
              <i style={{ width: `${Math.max(pct, 3)}%` }} />
            </span>
          </span>
          <Link className="btn out sm pn-chart" href={SOUNDS_HREF}>
            <List className="size-4" aria-hidden />
            <span>{tr("pron.chart")}</span>
          </Link>
        </div>
      </div>

      <div className="rwrap">
        <div className="rcol">
          <div className="ubw">
            <div className={cn("ubn u-pn", unitState === "future" && "fut")}>
              <button type="button" className="ubn-a" onClick={() => goUnit(unit - 1)} aria-label={tr("pron.unitPrev")} disabled={unit <= 0}>
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button type="button" className="ubn-m" onClick={() => setPicker((p) => !p)} aria-expanded={picker} data-testid="pn-unit-banner">
                <small>{tr("pron.unitTag", { n: unit })}</small>
                <b>{unitName(locale, unitInfo)}</b>
                <span>
                  {!unitInfo.available
                    ? tr("pron.unitComing", { y: unitInfo.stepCount })
                    : unitState === "future"
                      ? tr("pron.unitFuture", { y: unitInfo.stepCount })
                      : tr(unitState === "past" ? "pron.unitPast" : "pron.unitSteps", { x: done, y: unitInfo.stepCount })}
                  {picker ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
                </span>
              </button>
              <button type="button" className="ubn-a" onClick={() => goUnit(unit + 1)} aria-label={tr("pron.unitNext")} disabled={unit >= 7}>
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
            {picker && <UnitPicker view={view} unit={unit} locale={locale} currentUnit={current?.unitNo ?? null} onPick={goUnit} />}
          </div>

          <div className={cn("umap u-pn", popNode ? "has-pop" : "")} style={{ height: Math.max(y + 10, popY + (popNode ? 470 : 0)) }} data-testid="pn-map">
            {nodes}
            {popNode && (
              <>
                <div className="upop-s" onClick={closePop} />
                {popNode}
              </>
            )}
          </div>

          {unitDone && (
            <section className={cn("rcard pn-sdone", popping && "pop")} data-testid="pn-unit-done">
              <span className="rres-ic ok">
                <Trophy className="size-9" aria-hidden />
              </span>
              <h2>{tr("pron.unitDoneTitle", { n: unit, name: unitName(locale, unitInfo) })}</h2>
              <p className="rmut">{tr("pron.unitDoneSub", { x: steps.length, p: average })}</p>
              {nextUnit != null && (
                <button type="button" className="btn pri" onClick={() => goUnit(nextUnit)}>
                  {tr("pron.goUnit", { n: nextUnit, name: unitName(locale, view.units[nextUnit]) })}
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              )}
            </section>
          )}

          {nextUnit != null && (
            <div className="udiv">
              <span>{tr("pron.unitRow", { n: nextUnit, name: unitName(locale, view.units[nextUnit]) })}</span>
            </div>
          )}
          <div className="rend">
            {nextUnit != null && (
              <button type="button" className="btn out" onClick={() => goUnit(nextUnit)}>
                {current && nextUnit > current.unitNo && <Lock className="size-4" aria-hidden />}
                {tr(current && nextUnit > current.unitNo ? "pron.previewUnit" : "pron.seeUnit", { n: nextUnit })}
              </button>
            )}
            <Link href={SOUNDS_HREF} className="btn ghost">
              <List className="size-4" aria-hidden />
              {tr("pron.chart")}
            </Link>
          </div>
        </div>

        <aside className="rside pn-side" aria-label={tr("pron.sideLabel")} data-testid="pn-side">
          {sideStep && (
            <section className="rcard rstep" aria-labelledby="pnp-t">
              <StepBody view={view} step={sideStep} locale={locale} panel onBack={sideStep.code !== current?.code && current ? () => goUnit(current.unitNo) : undefined} />
            </section>
          )}
          <section className="rcard">
            <div className="rch">
              <span className="pn-sic">
                <List className="size-5" aria-hidden />
              </span>
              <div>
                <b>{tr("pron.chart")}</b>
                <small>{tr("pron.chartSub")}</small>
              </div>
            </div>
            <Link className="btn out sm" href={SOUNDS_HREF}>
              {tr("pron.chartOpen")}
            </Link>
          </section>
          <section className="rcard" data-testid="pn-mistakes">
            <div className="rch">
              <span className="pn-sic warn">
                <NotebookPen className="size-5" aria-hidden />
              </span>
              <div>
                <b>{tr("pron.mistakes")}</b>
                <small>{view.mistakes.count ? tr("pron.mistakesSub", { n: view.mistakes.count }) : tr("pron.mistakesNone")}</small>
              </div>
            </div>
            {view.mistakes.labels.length > 0 && (
              <p className="pn-types">
                {view.mistakes.labels.map((label) => (
                  <span key={label} className="chip">
                    {label}
                  </span>
                ))}
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function StepBody({ view, step, locale, panel, onClose, onBack }: { view: PronPathView; step: PronPathStep; locale: Locale; panel: boolean; onClose?: () => void; onBack?: () => void }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const index = view.steps.findIndex((s) => s.code === step.code);
  const next = view.steps[index + 1] ?? null;
  const done = step.state === "done";
  const tried = !done && step.last != null;
  const Icon = done ? Check : step.kind === "check" ? Trophy : step.kind === "review" ? Repeat : Star;
  const href = `${PRON_HREF}/step/${step.code}`;
  const current = view.current ? view.steps.find((s) => s.code === view.current) : null;
  return (
    <>
      <div className="rsh-h">
        <span className={cn("rsh-ic", step.kind === "learn" ? "uic u-pn" : "k-a")}>
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="rsh-tt">
          <small>{tr("pron.unitRow", { n: step.unitNo, name: unitName(locale, view.units[step.unitNo]) })}</small>
          <h2 id={panel ? "pnp-t" : "pnh-t"}>{stepFull(locale, step)}</h2>
        </div>
        {!panel && (
          <button type="button" className="ibtn" onClick={onClose} aria-label={tr("pron.close")}>
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <ul className="pn-parts">
        {step.cardCount > 0 && (
          <li>
            <BookOpen className="size-4" aria-hidden />
            <span>
              <b>{tr("pron.partCards")}</b> · {tr(step.kind === "review" ? "pron.cardsReview" : "pron.cardsN", { n: step.cardCount })}
            </span>
          </li>
        )}
        <li>
          <PenLine className="size-4" aria-hidden />
          <span>
            <b>{tr("pron.partItems")}</b> · {tr(step.kind === "review" ? "pron.itemsReview" : step.kind === "check" ? "pron.itemsCheck" : "pron.itemsN", { n: step.itemCount, u: step.unitNo - 1 })}
          </span>
        </li>
        <li>
          <Clock className="size-4" aria-hidden />
          <span>{tr("pron.about", { n: step.minutes })}</span>
        </li>
      </ul>
      <p className="pn-types">
        {step.types.map((type) => (
          <span key={type} className="chip">
            {tr(`pron.type.${type}`)}
          </span>
        ))}
      </p>
      {done ? (
        <p className="pn-stat ok">
          <Check className="size-4" aria-hidden />
          {tr("pron.statDone", { n: step.best ?? 0 })}
        </p>
      ) : tried ? (
        <p className="pn-stat warn">
          <AlertCircle className="size-4" aria-hidden />
          {tr("pron.statTried", { n: step.last ?? 0 })}
        </p>
      ) : (
        <p className="pn-stat">
          <Target className="size-4" aria-hidden />
          {tr("pron.statGoal", { next: nextName(locale, step, next) })}
        </p>
      )}
      <Link href={href} className={cn("btn wide", done ? "out" : "pri")} data-testid="pn-start">
        {done && <RotateCcw className="size-4" aria-hidden />}
        {tr(done || tried ? "pron.retry" : "pron.begin")}
      </Link>
      {panel && onBack && current && (
        <button type="button" className="btn ghost sm" onClick={onBack}>
          <ChevronLeft className="size-4" aria-hidden />
          {tr("pron.backTo", { step: stepName(locale, current) })}
        </button>
      )}
    </>
  );
}

function UnitPicker({ view, unit, locale, currentUnit, onPick }: { view: PronPathView; unit: number; locale: Locale; currentUnit: number | null; onPick: (unit: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const on = box?.querySelector<HTMLElement>(".upk-i.on");
    if (box && on) box.scrollTop = on.offsetTop - box.clientHeight / 2 + on.offsetHeight / 2;
  }, []);
  return (
    <div className="upk" role="region" aria-label={t(locale, "pron.unitList")} ref={ref}>
      <ul>
        <li className="upk-g">
          <span>{t(locale, "pron.title")}</span>
          <small>{fill(t(locale, "pron.unitListSub"), { n: view.header.stepsTotal })}</small>
        </li>
        {view.units.map((u) => {
          const state = currentUnit == null ? (u.available ? "past" : "future") : u.no < currentUnit ? "past" : u.no === currentUnit ? "current" : "future";
          return (
            <li key={u.no}>
              <button type="button" className={cn("upk-i", `st-${state}`, u.no === unit && "on")} onClick={() => onPick(u.no)} data-unit={u.no}>
                <span className="upk-d u-pn">
                  {state === "past" ? <Check className="size-3.5" aria-hidden /> : state === "current" ? <Star className="size-3.5" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
                </span>
                <span className="upk-t">
                  <b>{fill(t(locale, "pron.unitRow"), { n: u.no, name: unitName(locale, u) })}</b>
                  <small>{t(locale, state === "current" ? "pron.unitNow" : state === "past" ? "pron.unitDoneState" : "pron.unitLocked")}</small>
                </span>
                <span className="upk-n">
                  {u.done}/{u.stepCount}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
