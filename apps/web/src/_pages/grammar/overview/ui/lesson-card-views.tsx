"use client";

import { Check, TriangleAlert } from "lucide-react";
import type { Card } from "@exam-prep/core/src/modules/grammar/domain/grammar-cards";
import { cn } from "@/shared/lib";
import { Inline } from "./lesson-markdown";
import { card, chip, chipTone } from "@/features/grammar";

type Tr = (key: string, vars?: Record<string, string | number>) => string;
type Of<K extends Card["kind"]> = Extract<Card, { kind: K }>;

export const cardBox = cn(card, "flex flex-col gap-3 p-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2");
export const heading = "text-xl font-semibold leading-snug [overflow-wrap:anywhere] sm:text-2xl";
export const say = "text-[17px] leading-relaxed";

export function TeachCard({ current }: { current: Of<"teach"> }) {
  return (
    <section className={cardBox}>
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
  );
}

export function MistakeCard({ current, tr }: { current: Of<"mistake">; tr: Tr }) {
  return (
    <section className={cardBox}>
      <span className={cn(chip, chipTone.warn)}>
        <TriangleAlert className="size-3.5" aria-hidden />
        {tr("grammar.cards.dontMix")}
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
  );
}

type CheckProps = { current: Of<"check">; chosen: number | undefined; onPick: (i: number) => void; tr: Tr };

export function CheckCard({ current, chosen, onPick, tr }: CheckProps) {
  return (
    <section className={cardBox}>
      <span className={cn(chip, chipTone.new)}>{tr("grammar.cards.pick")}</span>
      <h2 className={heading}>{tr("grammar.cards.pickRight")}</h2>
      <div className="flex flex-col gap-2">
        {current.options.map((option, i) => {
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
              onClick={() => onPick(i)}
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
        {chosen !== undefined && (
          <p
            className={cn(
              "rounded-xl px-4 py-3 text-[15px] leading-relaxed motion-safe:animate-in motion-safe:fade-in",
              chosen === current.answer ? "bg-success/12" : "bg-destructive/10",
            )}
          >
            <b>{chosen === current.answer ? tr("grammar.cards.right") : tr("grammar.cards.wrong")}</b> {current.why}
          </p>
        )}
      </div>
    </section>
  );
}
