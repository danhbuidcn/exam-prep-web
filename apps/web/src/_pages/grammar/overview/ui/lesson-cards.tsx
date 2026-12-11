"use client";

import { useEffect } from "react";
import { clearSaved, useSavedScope, useSavedState, Burst, Sprout, TAKE_COLUMN } from "@/shared/ui";
import type { Card } from "@exam-prep/core/src/modules/grammar/domain/grammar-cards";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { btnGhost, btnPrimary, chip, chipTone } from "@/features/grammar";
import { CheckCard, MistakeCard, TeachCard, cardBox, heading, say } from "./lesson-card-views";

export function LessonCards({ cards, locale, children }: { cards: Card[]; locale: Locale; children?: React.ReactNode }) {
  const tr = (key: string, vars?: Record<string, string | number>) => {
    const text = t(locale, key);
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
          {finished ? tr("grammar.cards.complete") : tr("grammar.cards.progress", { n: at + 1, total })}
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
          <p className="text-sm text-muted-foreground">{tr("grammar.cards.meta", { n: current.cards, m: current.minutes })}</p>
        </section>
      )}

      {current?.kind === "teach" && <TeachCard key={at} current={current} />}
      {current?.kind === "mistake" && <MistakeCard key={at} current={current} tr={tr} />}
      {current?.kind === "check" && (
        <CheckCard key={at} current={current} chosen={picked[at]} onPick={(i) => setPicked((p) => ({ ...p, [at]: i }))} tr={tr} />
      )}

      {current?.kind === "tip" && (
        <section key={at} className={cardBox}>
          <span className={cn(chip, chipTone.new)}>{tr("grammar.cards.tip")}</span>
          <p className={say}>{current.text}</p>
        </section>
      )}

      {current?.kind === "recap" && (
        <section key={at} className={cardBox}>
          <h2 className={heading}>{tr("grammar.cards.recap")}</h2>
          <ol className="flex list-decimal flex-col gap-2.5 pl-6 text-[17px] leading-relaxed">
            {current.points.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ol>
        </section>
      )}

      {current?.kind === "explain" && (
        <section key={at} className={cardBox}>
          <span className={cn(chip, chipTone.new)}>{tr("grammar.cards.feynman")}</span>
          <h2 className={heading}>{tr("grammar.cards.explainTitle")}</h2>
          <label htmlFor="card-explain" className={say}>
            {tr("grammar.cards.explainAsk")}
          </label>
          <textarea
            id="card-explain"
            rows={3}
            value={said}
            onChange={(e) => setSaid(e.target.value)}
            placeholder={tr("grammar.cards.explainHint")}
            className="w-full rounded-xl border bg-background px-3 py-2 text-[16px]"
          />
        </section>
      )}

      {finished && (
        <section key="done" className={cn(cardBox, "relative items-center overflow-hidden rounded-[var(--radius-hero)] text-center")}>
          <Burst />
          <Sprout size={88} />
          <h2 className={heading}>{tr("grammar.cards.doneTitle")}</h2>
          <p className={say}>
            {checks.length > 0 ? tr("grammar.cards.doneScore", { x: right, n: checks.length }) : tr("grammar.cards.doneNoScore")}
          </p>
        </section>
      )}

      {!finished && (
        <div className="flex items-center justify-between gap-3">
          <button type="button" className={btnGhost} disabled={at === 0} onClick={() => setAt(at - 1)}>
            {tr("grammar.cards.back")}
          </button>
          <button type="button" className={cn(btnPrimary, "min-h-12 px-6")} disabled={mustPick} onClick={() => setAt(at + 1)}>
            {at === total - 1 ? tr("grammar.cards.finish") : at === 0 ? tr("grammar.cards.start") : tr("grammar.cards.next")}
          </button>
        </div>
      )}
      {finished && children}
    </div>
  );
}
