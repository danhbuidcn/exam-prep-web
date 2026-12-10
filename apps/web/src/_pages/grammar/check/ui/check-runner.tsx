"use client";

import Link from "next/link";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { ROAD_HREF } from "@/entities/learning-road";
import { TakeHeader, TAKE_COLUMN, TAKE_STAGE } from "@/shared/ui";
import { btnOutline, btnPrimary, card, type CheckState } from "@/features/grammar";
import { LETTERS, useCheckRun } from "../model/use-check-run";
import { CheckTiers } from "./check-tiers";

export function CheckRunner({
  locale,
  initial,
  clearRestart,
  roadNode = null,
}: {
  locale: Locale;
  initial: CheckState;
  clearRestart: boolean;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const { state, choice, setChoice, busy, error, resultHref, N, q, tierIndex, nextTier, answer, decide } = useCheckRun({
    initial,
    clearRestart,
    roadNode,
  });

  const option = (i: number | null, label: React.ReactNode, key: string) => (
    <button
      key={key}
      type="button"
      role="radio"
      aria-checked={choice === i}
      disabled={busy}
      onClick={() => setChoice(i)}
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left hover:bg-muted",
        choice === i && "border-primary bg-primary/10 hover:bg-primary/10",
      )}
    >
      {label}
    </button>
  );

  const pct = N ? Math.round((state.correct / N) * 100) : 0;
  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={roadNode ? { label: tr("road.exit"), href: ROAD_HREF } : { label: tr("grammar.exit"), href: "/ielts/grammar/check" }}
        title={tr("grammar.findGaps")}
        below={<CheckTiers tiers={state.tiers} tierIndex={tierIndex} label={tr("grammar.tiers")} tr={tr} />}
      >
        <span className="ml-auto text-sm tabular-nums text-muted-foreground">
          {Math.min(state.answered + 1, N)}/{N}
        </span>
      </TakeHeader>

      <div className={TAKE_STAGE}>
        <div className={cn(card, TAKE_COLUMN, "flex h-fit flex-col gap-3.5 p-4 sm:p-6")}>
          {q ? (
            <>
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {locale === "vi" ? q.topicVi : q.topicEn}
              </span>
              <p className="break-words text-[17px] font-medium leading-[26px]">{q.prompt}</p>
              <div className="flex flex-col gap-2" role="radiogroup" aria-label={tr("grammar.answer")}>
                {q.options.map((o, i) =>
                  option(
                    i,
                    <>
                      <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-sans text-xs font-semibold">
                        {LETTERS[i]}
                      </kbd>
                      <span className="min-w-0 break-words">{o}</span>
                    </>,
                    String(i),
                  ),
                )}
                {option(null, <span>{tr("grammar.dontKnow")}</span>, "none")}
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {tr("grammar.error")}
                </p>
              )}
              <div className="flex justify-end max-sm:[&>*]:flex-1">
                <button type="button" disabled={busy || choice === undefined} onClick={() => void answer()} className={btnPrimary}>
                  {tr("grammar.checkNext")}
                </button>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-lg font-semibold">{fill(tr("grammar.tierDone"), { tier: tr(`grammar.tier.${state.tier}`) })}</h1>
              <p className="text-[26px] font-bold leading-[34px]">
                {state.correct}/{N} · {pct}%
              </p>
              <p>
                {state.canContinue && nextTier
                  ? fill(tr("grammar.tierPass"), { tier: tr(`grammar.tier.${nextTier}`) })
                  : pct >= 80
                    ? tr("grammar.tierAllDone")
                    : tr("grammar.tierFail")}
              </p>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {tr("grammar.error")}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2 max-sm:[&>*]:flex-1">
                {state.canContinue && nextTier ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => void decide(false)} className={btnOutline}>
                      {tr("grammar.stopMap")}
                    </button>
                    <button type="button" disabled={busy} onClick={() => void decide(true)} className={btnPrimary}>
                      {fill(tr("grammar.continueTier"), { tier: tr(`grammar.tier.${nextTier}`) })}
                    </button>
                  </>
                ) : (
                  <Link href={resultHref} className={btnPrimary}>
                    {tr("grammar.seeMap")}
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
