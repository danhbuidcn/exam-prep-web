"use client";

import { useEffect } from "react";
import { clearSaved, useSavedScope, useSavedState } from "@/components/take/saved-state";
import { Check, TriangleAlert } from "lucide-react";
import { Burst, Sprout } from "@/components/ui/sprout";
import type { Card } from "@exam-prep/core/src/study/grammar-cards";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { Inline } from "./lesson-markdown";
import { btnGhost, btnPrimary, card, chip, chipTone } from "@/components/grammar/shared";
import { TAKE_COLUMN } from "@/components/take/stage";

const cardBox = cn(card, "flex flex-col gap-3 p-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2");
const heading = "text-xl font-semibold leading-snug [overflow-wrap:anywhere] sm:text-2xl";
const say = "text-[17px] leading-relaxed";

export function LessonCards({ cards, locale, children }: { cards: Card[]; locale: Locale; children?: React.ReactNode }) {
  const tr = (key: string, vars?: Record<string, string | number>) => {
    const text = t(locale, `grammar.cards.${key}`);
    return vars ? fill(text, vars) : text;
  };
  const total = cards.length;
  const scope = useSavedScope();
  const [at, setAt] = useSavedState(
    "at",
    0,
    (saved): saved is number => Number.isInteger(saved) && (saved as number) >= 0 && (saved as number) <= total,
  );
  const [picked, setPicked] = useSavedState<Record<number, number>>(
    "picked",
    {},
    (saved): saved is Record<number, number> => typeof saved === "object" && saved !== null && !Array.isArray(saved),
  );
  const [said, setSaid] = useSavedState("said", "", (saved): saved is string => typeof saved === "string");
  const finished = at >= total;
  useEffect(() => {
    if (finished) clearSaved(scope);
  }, [finished, scope]);
  const current = finished ? null : cards[at];
  const mustPick = current?.kind === "check" && picked[at] === undefined;
  const checks = cards.map((c, i) => [c, i] as const).filter(([c]) => c.kind === "check");
  const right = checks.filter(([c, i]) => c.kind === "check" && picked[i] === c.answer).length;

  return (
    <div className={cn(TAKE_COLUMN, "mx-auto flex flex-col gap-4")}>
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-sm font-semibold tabular-nums">
          {finished ? tr("complete") : tr("progress", { n: at + 1, total })}
        </span>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((100 * at) / total)}
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
            style={{ width: `${(100 * at) / total}%` }}
          />
        </div>
      </div>

      {current?.kind === "intro" && (
        <section key={at} className={cn(cardBox, "items-start")}>
          <h2 className={heading}>{current.title}</h2>
          <p className={say}>{current.goal}</p>
          <p className="text-sm text-muted-foreground">{tr("meta", { n: current.cards, m: current.minutes })}</p>
        </section>
      )}

      {current?.kind === "teach" && (
        <section key={at} className={cardBox}>
          <h2 className={heading}>{current.title}</h2>
          {current.say && (
            <p className={say}>
              <Inline text={current.say} />
            </p>
          )}
          {current.example && <p className="rounded-xl bg-muted px-4 py-3 text-[17px] font-medium italic">{current.example}</p>}
          {current.rows.length > 0 && (
            <ul className="flex flex-col gap-2">
              {current.rows.map((row, i) => (
                <li key={i} className="flex flex-col gap-0.5 rounded-xl bg-muted px-4 py-2.5">
                  <b className="font-semibold [overflow-wrap:anywhere]">
                    <Inline text={row[row.length - 1]} />
                  </b>
                  <span className="text-sm text-muted-foreground">
                    {row
                      .slice(0, -1)
                      .map((cell) => cell.replace(/\*\*/g, ""))
                      .join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {current?.kind === "mistake" && (
        <section key={at} className={cardBox}>
          <span className={cn(chip, chipTone.warn)}>
            <TriangleAlert className="size-3.5" aria-hidden />
            {tr("dontMix")}
          </span>
          <h2 className={heading}>{current.title}</h2>
          <p className={cn(say, "rounded-xl bg-destructive/10 px-4 py-2.5 [overflow-wrap:anywhere]")}>
            <span aria-hidden>✗ </span>
            <s>{current.wrong}</s>
          </p>
          <p className={cn(say, "rounded-xl bg-success/12 px-4 py-2.5 font-medium [overflow-wrap:anywhere]")}>
            <span aria-hidden>✓ </span>
            {current.right}
          </p>
          {current.why && <p className={say}>{current.why}</p>}
        </section>
      )}

      {current?.kind === "check" && (
        <section key={at} className={cardBox}>
          <span className={cn(chip, chipTone.new)}>{tr("pick")}</span>
          <h2 className={heading}>{tr("pickRight")}</h2>
          <div className="flex flex-col gap-2">
            {current.options.map((option, i) => {
              const chosen = picked[at];
              const state =
                chosen === undefined
                  ? ""
                  : i === current.answer
                    ? "border-success bg-success/12"
                    : i === chosen
                      ? "border-destructive bg-destructive/10"
                      : "";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={chosen !== undefined}
                  onClick={() => setPicked((p) => ({ ...p, [at]: i }))}
                  className={cn(
                    "flex min-h-[52px] items-center gap-3 rounded-2xl border bg-card px-4 py-2 text-left text-[17px] enabled:hover:bg-muted",
                    state,
                  )}
                >
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                    {"AB"[i]}
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{option}</span>
                  {chosen !== undefined && i === current.answer && <Check className="size-5 shrink-0 text-success" aria-hidden />}
                </button>
              );
            })}
          </div>
          <div role="status" aria-live="polite">
            {picked[at] !== undefined && (
              <p
                className={cn(
                  "rounded-xl px-4 py-3 text-[15px] leading-relaxed motion-safe:animate-in motion-safe:fade-in",
                  picked[at] === current.answer ? "bg-success/12" : "bg-destructive/10",
                )}
              >
                <b>{picked[at] === current.answer ? tr("right") : tr("wrong")}</b> {current.why}
              </p>
            )}
          </div>
        </section>
      )}

      {current?.kind === "tip" && (
        <section key={at} className={cardBox}>
          <span className={cn(chip, chipTone.new)}>{tr("tip")}</span>
          <p className={say}>{current.text}</p>
        </section>
      )}

      {current?.kind === "recap" && (
        <section key={at} className={cardBox}>
          <h2 className={heading}>{tr("recap")}</h2>
          <ol className="flex list-decimal flex-col gap-2.5 pl-6 text-[17px] leading-relaxed">
            {current.points.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ol>
        </section>
      )}

      {current?.kind === "explain" && (
        <section key={at} className={cardBox}>
          <span className={cn(chip, chipTone.new)}>{tr("feynman")}</span>
          <h2 className={heading}>{tr("explainTitle")}</h2>
          <label htmlFor="card-explain" className={say}>
            {tr("explainAsk")}
          </label>
          <textarea
            id="card-explain"
            rows={3}
            value={said}
            onChange={(e) => setSaid(e.target.value)}
            placeholder={tr("explainHint")}
            className="w-full rounded-xl border bg-background px-3 py-2 text-[16px]"
          />
        </section>
      )}

      {finished && (
        <section key="done" className={cn(cardBox, "relative items-center overflow-hidden rounded-[var(--radius-hero)] text-center")}>
          <Burst />
          <Sprout size={88} />
          <h2 className={heading}>{tr("doneTitle")}</h2>
          <p className={say}>{checks.length > 0 ? tr("doneScore", { x: right, n: checks.length }) : tr("doneNoScore")}</p>
        </section>
      )}

      {!finished && (
        <div className="flex items-center justify-between gap-3">
          <button type="button" className={btnGhost} disabled={at === 0} onClick={() => setAt(at - 1)}>
            {tr("back")}
          </button>
          <button type="button" className={cn(btnPrimary, "min-h-12 px-6")} disabled={mustPick} onClick={() => setAt(at + 1)}>
            {at === total - 1 ? tr("finish") : at === 0 ? tr("start") : tr("next")}
          </button>
        </div>
      )}
      {finished && children}
    </div>
  );
}
