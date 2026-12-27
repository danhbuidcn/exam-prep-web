"use client";

import { KbdHint, RetryBox, SayButton, TAKE_COLUMN } from "@/shared/ui";
import { cn, fill, spokenSentence } from "@/shared/lib";
import type { Locale } from "@exam-prep/i18n";
import { LETTERS, type PracticeRun } from "../model/use-practice-run";
import { btnOutline, btnPrimary, card, type Exercise } from "./grammar-shared";

export function PracticeQuestion({
  run,
  exercise: e,
  locale,
  tr,
  explanation,
  rightText,
}: {
  run: PracticeRun;
  exercise: Exercise;
  locale: Locale;
  tr: (key: string) => string;
  explanation: (x: { explanationVi: string | null; explanationEn: string | null }) => string | null;
  rightText: (ex: Pick<Exercise, "type" | "options">, d: { answers: string[]; alreadyCorrect: boolean }) => string;
}) {
  const {
    N,
    nav,
    index,
    value,
    setValue,
    feedback,
    busy,
    error,
    inputRef,
    final,
    retry,
    locked,
    shownValue,
    submit,
    checkAgain,
    tryAgain,
    next,
    result,
    ok,
  } = run;
  const key = result?.answers[0] ?? "";
  const rightAnswer = result?.alreadyCorrect ? e.prompt : e.type === "recognition" ? (e.options?.[LETTERS.indexOf(key)] ?? "") : key;
  const spoken = ok ? spokenSentence(e.prompt, rightAnswer) : null;
  return (
    <div className={cn(card, TAKE_COLUMN, "flex h-fit flex-col gap-3.5 p-4 sm:p-6")}>
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr(`grammar.type.${e.type}`)}</span>
      <p className="break-words text-[17px] font-medium leading-[26px]">{e.prompt}</p>

      {e.type === "recognition" ? (
        <div className="flex flex-col gap-2" role="radiogroup" aria-label={tr("grammar.answer")}>
          {(e.options ?? []).map((o, i) => {
            const L = LETTERS[i];
            const right = result?.answers[0] === L;
            const chosen = shownValue === L;
            return (
              <button
                key={L}
                type="button"
                role="radio"
                aria-checked={chosen}
                disabled={locked || busy}
                onClick={() => setValue(L)}
                className={cn(
                  "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left disabled:cursor-default",
                  !locked && "hover:bg-muted",
                  locked
                    ? right && retry.open
                      ? "border-success bg-success/12"
                      : chosen
                        ? "border-destructive bg-destructive/10"
                        : ""
                    : chosen && "border-primary bg-primary/10",
                )}
              >
                <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-sans text-xs font-semibold">
                  {L}
                </kbd>
                <span className="min-w-0 break-words">{o}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            ref={inputRef}
            value={shownValue}
            onChange={(ev) => setValue(ev.target.value)}
            disabled={locked || busy}
            maxLength={400}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={tr("grammar.answer")}
            className={cn(
              "h-12 w-full min-w-0 shrink-0 rounded-2xl border sm:w-auto sm:flex-1 border-input bg-background px-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-100",
              locked && (ok ? "border-success" : "border-destructive"),
            )}
          />
          {e.type === "correct" && !locked && (
            <button type="button" disabled={busy} onClick={() => (final ? checkAgain(true) : void submit(true))} className={btnOutline}>
              {tr("grammar.alreadyCorrect")}
            </button>
          )}
        </div>
      )}

      {feedback?.kind === "typo" && (
        <div role="status" className="flex flex-col gap-1 rounded-2xl border border-warning/50 bg-warning/10 px-4 py-3">
          <b>{tr("grammar.typo")}</b>
          <p>{tr("grammar.typoHint")}</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {tr("grammar.error")}
        </p>
      )}

      {result && retry.state === "wrong" ? (
        <RetryBox locale={locale} onAgain={tryAgain} onShow={retry.show} />
      ) : result && retry.open ? (
        <div
          role="status"
          className={cn(
            "flex flex-col gap-1.5 rounded-2xl border px-4 py-3",
            ok ? "border-success/40 bg-success/8" : "border-destructive/40 bg-destructive/6",
          )}
        >
          <p>
            {spoken && <SayButton text={spoken} locale={locale} className="float-right" />}
            <b className={ok ? "text-success" : "text-destructive"}>{tr(ok ? "grammar.correct" : "grammar.wrong")}</b>
            {ok && result.xp > 0 && retry.state !== "late" && (
              <b className="ml-2 text-primary-text">{fill(tr("grammar.xp"), { n: result.xp })}</b>
            )}
            {retry.state === "late" && <span className="ml-2 text-sm text-muted-foreground">{tr("retry.late")}</span>}
          </p>
          {!ok && (
            <p className="break-words">
              {tr("grammar.answerIs")} <b>{rightText(e, result)}</b>
            </p>
          )}
          {explanation(result) && <p className="break-words">{explanation(result)}</p>}
          {result.aiNoteVi && <p className="break-words text-sm text-muted-foreground">{result.aiNoteVi}</p>}
          <div className="flex justify-end pt-1 max-sm:[&>*]:flex-1">
            <button type="button" autoFocus={index === nav.max} onClick={next} className={btnPrimary}>
              {index + 1 >= N ? (
                tr("grammar.toSummary")
              ) : (
                <>
                  {tr("grammar.nextQ")}
                  <KbdHint keys="Enter" />
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end max-sm:[&>*]:flex-1">
          <button
            type="button"
            disabled={busy || !value.trim()}
            onClick={() => (final ? checkAgain() : void submit())}
            className={btnPrimary}
          >
            {tr("grammar.check")}
            <KbdHint keys="Enter" />
          </button>
        </div>
      )}
    </div>
  );
}
