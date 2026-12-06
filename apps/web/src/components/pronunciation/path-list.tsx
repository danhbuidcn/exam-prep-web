import Link from "next/link";
import { Check, ChevronDown, List, Lock, Play } from "lucide-react";
import type { PronPathView } from "@exam-prep/core";
import { card } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { SOUNDS_HREF, stepFull, unitName } from "./helpers";

const stepHref = (code: string) => `/ielts/pronunciation/step/${code}`;

/**
 * Extra pronunciation practice (Q35b): the 8 units as a list, not a map of its own. The road map already carries the pronunciation
 * steps; the unit being learned is open, the others are one line. A step opens at 80% on the one before it (unchanged).
 */
export function PronPathList({ view, locale }: { view: PronPathView; locale: Locale }) {
  const { header } = view;
  const current = view.steps.find((step) => step.code === view.current) ?? null;
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4" data-testid="pron-list">
      <header className="flex flex-col items-start gap-2">
        <h1 className="text-2xl font-semibold">{t(locale, "pron.listTitle")}</h1>
        <p className="text-sm text-muted-foreground">{fill(t(locale, "pron.progress"), { u: header.unitsDone, s: header.stepsDone, t: header.stepsTotal })}</p>
        {current && (
          <Link href={stepHref(current.code)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/85">
            <Play className="size-4" aria-hidden />
            {t(locale, "pron.doNext")}
          </Link>
        )}
      </header>
      <div className="flex flex-col gap-2">
        {view.units.map((unit) => {
          const steps = view.steps.filter((step) => step.unitNo === unit.no);
          return (
            <details key={unit.no} className={cn(card, "group overflow-hidden")} open={current?.unitNo === unit.no || undefined} data-testid="pron-unit">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2">
                <span className="flex min-w-0 flex-1 flex-col">
                  <small className="text-xs text-muted-foreground">{fill(t(locale, "pron.unitN"), { n: unit.no })}</small>
                  <b className="truncate">{unitName(locale, unit)}</b>
                </span>
                <span className="text-[13px] tabular-nums text-muted-foreground">{unit.available ? `${unit.done}/${unit.stepCount}` : t(locale, "pron.soon")}</span>
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <ul className="flex flex-col px-2 pb-2">
                {steps.map((step) => {
                  const inner = (
                    <>
                      <span aria-hidden className={cn("flex w-5 shrink-0 justify-center", step.state === "done" ? "text-success" : "text-muted-foreground")}>
                        {step.state === "done" ? <Check className="size-4" /> : step.state === "locked" ? <Lock className="size-3.5" /> : <Play className="size-3.5" />}
                      </span>
                      <span className="min-w-0 flex-1 break-words">{stepFull(locale, step)}</span>
                      {step.best != null && <span className="text-[13px] tabular-nums text-muted-foreground">{step.best}%</span>}
                    </>
                  );
                  const row = "flex min-h-11 items-center gap-3 rounded-[10px] px-2 py-1.5 text-sm";
                  return (
                    <li key={step.code} data-state={step.state}>
                      {step.state === "locked" ? (
                        <div className={cn(row, "opacity-50")} aria-disabled>
                          {inner}
                        </div>
                      ) : (
                        <Link href={stepHref(step.code)} className={cn(row, "hover:bg-muted", step.code === view.current && "bg-primary/8")}>
                          {inner}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
      <Link href={SOUNDS_HREF} className={cn(card, "flex min-h-14 items-center gap-3 px-4 py-2 font-semibold hover:bg-muted")}>
        <List className="size-5 text-primary-text" aria-hidden />
        {t(locale, "pron.chart")}
      </Link>
    </div>
  );
}
