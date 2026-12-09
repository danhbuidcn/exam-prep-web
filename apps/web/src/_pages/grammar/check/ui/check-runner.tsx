"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { s3Action } from "@/shared/api";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { ROAD_HREF, withRoadNode } from "@/components/road/road-node";
import { TakeHeader } from "@/components/take/take-header";
import { TAKE_COLUMN, TAKE_STAGE } from "@/components/take/stage";
import { cn } from "@/lib/utils";
import { btnOutline, btnPrimary, card, type CheckState } from "@/components/grammar/shared";

const LETTERS = "ABCD";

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
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [choice, setChoice] = useState<number | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const resultHref = withRoadNode(`/ielts/grammar/check/result?id=${state.id}`, roadNode);

  useEffect(() => router.prefetch(resultHref), [router, resultHref]);

  useEffect(() => {
    if (clearRestart) router.replace(withRoadNode("/ielts/grammar/check/run", roadNode));
  }, [clearRestart, roadNode, router]);

  const N = state.questions.length;
  const q = state.tierDone ? null : state.questions[state.answered];
  const tierIndex = state.tiers.indexOf(state.tier);
  const nextTier = state.tiers[tierIndex + 1];

  const answer = useCallback(async () => {
    if (!q || choice === undefined || busy) return;
    setBusy(true);
    setError(false);
    try {
      setState(await s3Action<CheckState>("POST", `/ielts/grammar/check/${state.id}/answers`, { exerciseRef: q.id, choice }));
      setChoice(undefined);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }, [q, choice, busy, state.id]);

  const decide = async (goOn: boolean) => {
    setBusy(true);
    setError(false);
    try {
      const next = await s3Action<CheckState>("POST", `/ielts/grammar/check/${state.id}/continue`, { goOn });
      if (goOn && !next.finished) {
        setState(next);
        setBusy(false);
      } else router.push(resultHref);
    } catch {
      setError(true);
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!q || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === "Enter") {
        if (target?.tagName === "A" || (target?.tagName === "BUTTON" && target.getAttribute("role") !== "radio")) return;
        ev.preventDefault();
        void answer();
        return;
      }
      const k = ev.key.toUpperCase();
      const i = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : "1234".indexOf(ev.key);
      if (i >= 0 && i < q.options.length) setChoice(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, answer]);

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
        below={
          <div className="flex gap-1 border-t overflow-x-auto scroll-fade-x px-3 py-2 sm:px-6" aria-label={tr("grammar.tiers")}>
            {state.tiers.map((code, i) => (
              <span
                key={code}
                aria-current={i === tierIndex ? "step" : undefined}
                className={cn(
                  "min-w-[76px] flex-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-center text-xs font-semibold",
                  i === tierIndex
                    ? "bg-primary text-primary-foreground"
                    : i < tierIndex
                      ? "bg-success/15 text-success"
                      : i === tierIndex + 1
                        ? "bg-primary/15 text-primary-text"
                        : "bg-muted text-muted-foreground",
                )}
              >
                {tr(`grammar.tier.${code}`)}
              </span>
            ))}
          </div>
        }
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
