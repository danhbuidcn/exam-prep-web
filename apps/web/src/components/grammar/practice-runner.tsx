"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { RoadFinish } from "@/components/road/road-finish";
import { ROAD_HREF } from "@/components/road/road-node";
import { QuestionStrip } from "@/components/take/question-strip";
import { StepToast } from "@/components/take/step-toast";
import { TakeHeader } from "@/components/take/take-header";
import { useStepNav } from "@/components/take/use-step-nav";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { answerText, btnOutline, btnPrimary, card, type AnswerResult, type Exercise, type Lang } from "./shared";
import { KbdHint } from "@/components/ui/kbd-hint";

export type PracticeItem = { lessonId: string; exercise: Exercise };
type Done = { ok: boolean; answer: string; answers: string[]; alreadyCorrect: boolean; explanationVi: string | null; explanationEn: string | null };
type Feedback = { kind: "typo" } | { kind: "final"; result: AnswerResult };

const LETTERS = "ABCD";

/**
 * Practice screen (F4) and "mistakes" mode (F6): one question at a time, Kiểm tra (Enter),
 * typo → one retry, result panel, then a summary x/N with the answer review.
 */
export function PracticeRunner({
  locale, explainLang, mode, title, exitHref, items, prior, nextHref, roadNode = null,
}: {
  locale: Locale;
  explainLang: Lang;
  mode: "lesson" | "mistakes";
  title: string;
  exitHref: string;
  items: PracticeItem[];
  /** Answers saved earlier (lesson mode): exercise id → "+answer" / "-answer". */
  prior: Record<string, string>;
  nextHref: string | null;
  /** Opened from the learning road (`?from=road&node=…`): the summary saves the item and leads back to the road. */
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const N = items.length;
  const [results, setResults] = useState<Record<string, Done>>(() => {
    const out: Record<string, Done> = {};
    for (const { exercise: e } of items) {
      const p = prior[e.id];
      if (p === undefined) continue;
      out[e.id] = { ok: p.startsWith("+"), answer: p.slice(1), answers: e.answers ?? [], alreadyCorrect: Boolean(e.alreadyCorrect), explanationVi: e.explanationVi ?? null, explanationEn: e.explanationEn ?? null };
    }
    return out;
  });
  const firstOpen = items.findIndex(({ exercise }) => !(exercise.id in prior));
  // Steps 0..N-1 are the questions, step N is the summary; every answered question can be viewed again (read-only).
  const nav = useStepNav(N + 1, firstOpen < 0 ? N : firstOpen);
  const { index } = nav;
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [review, setReview] = useState(firstOpen < 0);
  const inputRef = useRef<HTMLInputElement>(null);

  const item = index < N ? items[index] : null;
  const e = item?.exercise;
  const done = e ? results[e.id] : undefined;
  const final = Boolean(done);
  const shownValue = done ? (done.answer === "__ok__" ? "" : done.answer) : value;

  const submit = useCallback(
    async (alreadyCorrect = false) => {
      if (!item || !e || busy || final) return;
      const answer = alreadyCorrect ? "" : value.trim();
      if (!alreadyCorrect && !answer) return;
      setBusy(true);
      setError(false);
      try {
        const result = await s3Action<AnswerResult>("POST", "/ielts/grammar/answers", {
          lessonId: item.lessonId,
          exerciseId: e.id,
          answer,
          ...(alreadyCorrect ? { alreadyCorrect: true } : {}),
          ...(feedback?.kind === "typo" ? { retry: true } : {}),
          ...(mode === "mistakes" ? { fromMistakes: true } : {}),
        });
        if (result.verdict === "typo") {
          setFeedback({ kind: "typo" });
          inputRef.current?.focus();
        } else {
          setFeedback({ kind: "final", result });
          setResults((r) => ({
            ...r,
            [e.id]: { ok: result.verdict === "correct", answer: alreadyCorrect ? "__ok__" : answer, answers: result.answers, alreadyCorrect: result.alreadyCorrect, explanationVi: result.explanationVi, explanationEn: result.explanationEn },
          }));
        }
      } catch {
        setError(true);
      } finally {
        setBusy(false);
      }
    },
    [item, e, busy, final, value, feedback, mode],
  );

  const { next } = nav;
  // A new step starts clean: typed text, typo hint and error belong to the question you just left.
  useEffect(() => {
    setFeedback(null);
    setValue("");
    setError(false);
  }, [index]);

  useEffect(() => {
    if (e && e.type !== "recognition") inputRef.current?.focus();
  }, [e]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!e || ev.ctrlKey || ev.metaKey || ev.altKey || (target?.tagName === "BUTTON" && target.getAttribute("role") !== "radio") || target?.tagName === "TEXTAREA" || target?.tagName === "A") return;
      if (ev.key === "Enter") {
        ev.preventDefault();
        if (!final) void submit();
        else if (index === nav.max) next();
        return;
      }
      if (e.type === "recognition" && !final && target?.tagName !== "INPUT") {
        const k = ev.key.toUpperCase();
        const i = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : "1234".indexOf(ev.key);
        if (i >= 0 && i < (e.options?.length ?? 0)) setValue(LETTERS[i]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [e, final, index, nav.max, next, submit]);

  const explanation = (x: { explanationVi: string | null; explanationEn: string | null }) =>
    explainLang === "en" ? x.explanationEn ?? x.explanationVi : x.explanationVi ?? x.explanationEn;
  const rightText = (ex: Pick<Exercise, "type" | "options">, d: { answers: string[]; alreadyCorrect: boolean }) =>
    d.alreadyCorrect ? tr("grammar.alreadyCorrect") : answerText(ex, d.answers[0] ?? "", tr("grammar.alreadyCorrect"));

  const header = (
    <TakeHeader
      exit={roadNode ? { label: tr("road.exit"), href: ROAD_HREF } : { label: tr("grammar.exit"), href: exitHref }}
      title={title}
      below={
        <QuestionStrip
          label={fill(tr("grammar.counter"), { n: Math.min(index + 1, N), total: N })}
          count={N}
          current={Math.min(index, N - 1)}
          answered={(i) => items[i].exercise.id in results}
          onSelect={nav.goTo}
          canSelect={(i) => i <= nav.max}
        />
      }
    >
      <span className="flex-1" />
      <button type="button" onClick={nav.back} disabled={index === 0} aria-label={tr("step.back")} title="Alt+←" className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent">
        <ArrowLeft className="size-4" aria-hidden />
        <span className="hidden sm:inline">{tr("step.back")}</span>
      </button>
    </TakeHeader>
  );

  if (!item || !e) {
    const right = items.filter(({ exercise }) => results[exercise.id]?.ok).length;
    return (
      <div className="flex min-h-screen flex-col">
        {header}
        <div className="flex flex-1 justify-center px-3 pb-12 pt-4 sm:px-5 sm:pt-8">
          <div className={cn(card, "flex h-fit w-full max-w-2xl flex-col gap-4 p-5 sm:p-6")}>
            {N === 0 ? (
              <p className="text-muted-foreground">{tr("grammar.noQuestions")}</p>
            ) : (
              <>
                <h1 className="text-lg font-semibold">{tr("grammar.summary")}</h1>
                <p className="text-[26px] font-bold leading-[34px]">{fill(tr("grammar.score"), { x: right, n: N })}</p>
                {mode === "mistakes" && <p className="text-muted-foreground">{tr("grammar.fixedNote")}</p>}
              </>
            )}
            <div className="flex flex-wrap justify-end gap-2 max-sm:[&>*]:flex-1">
              {N > 0 && <button type="button" aria-expanded={review} onClick={() => setReview(!review)} className={btnOutline}>{tr("grammar.review")}</button>}
              {roadNode && mode === "lesson" ? null : mode === "mistakes" ? (
                <Link href="/ielts/grammar/mistakes" className={btnPrimary}>{tr("grammar.backToMistakes")}</Link>
              ) : nextHref ? (
                <Link href={nextHref} className={btnPrimary}>{tr("grammar.nextLesson")}</Link>
              ) : (
                <Link href="/ielts/grammar" className={btnPrimary}>{tr("grammar.backToGrammar")}</Link>
              )}
            </div>
            {roadNode && mode === "lesson" && N > 0 && <RoadFinish node={roadNode} locale={locale} title={title} className="border-t pt-4" />}
            {review && N > 0 && (
              <ul className="divide-y border-t">
                {items.map(({ exercise: x }) => {
                  const d = results[x.id];
                  const ok = Boolean(d?.ok);
                  const answers = d ?? { answers: x.answers ?? [], alreadyCorrect: Boolean(x.alreadyCorrect), explanationVi: x.explanationVi ?? null, explanationEn: x.explanationEn ?? null };
                  return (
                    <li key={x.id} className="flex gap-3 py-3">
                      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold", ok ? "bg-success/15 text-success" : "bg-destructive/12 text-destructive")}>{ok ? "✓" : "✕"}</span>
                      <div className="flex min-w-0 flex-col gap-0.5 break-words">
                        <span>{x.prompt}</span>
                        {d && !ok && d.answer && <s className="text-sm text-destructive">{answerText(x, d.answer, tr("grammar.alreadyCorrect"))}</s>}
                        {(answers.answers.length > 0 || answers.alreadyCorrect) && <span className="text-sm text-muted-foreground">{tr("grammar.answerIs")} <b className="text-success">{rightText(x, answers)}</b></span>}
                        {!ok && explanation(answers) && <span className="text-sm text-muted-foreground">{explanation(answers)}</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        {nav.justMoved && <StepToast locale={locale} step={index + 1} onBack={nav.back} />}
      </div>
    );
  }

  const result: AnswerResult | null = feedback?.kind === "final" ? feedback.result : done ? { verdict: done.ok ? "correct" : "wrong", answers: done.answers, alreadyCorrect: done.alreadyCorrect, explanationVi: done.explanationVi, explanationEn: done.explanationEn, xp: 0 } : null;
  const ok = result?.verdict === "correct";
  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <div className="flex flex-1 justify-center px-3 pb-12 pt-4 sm:px-5 sm:pt-8">
        <div className={cn(card, "flex h-fit w-full max-w-2xl flex-col gap-3.5 p-4 sm:p-6")}>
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
                    disabled={final || busy}
                    onClick={() => setValue(L)}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left disabled:cursor-default",
                      !final && "hover:bg-muted",
                      final ? (right ? "border-success bg-success/12" : chosen ? "border-destructive bg-destructive/10" : "") : chosen && "border-primary bg-primary/10",
                    )}
                  >
                    <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-sans text-xs font-semibold">{L}</kbd>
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
                disabled={final || busy}
                maxLength={400}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label={tr("grammar.answer")}
                className={cn(
                  "h-12 w-full min-w-0 shrink-0 rounded-2xl border sm:w-auto sm:flex-1 border-input bg-background px-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-100",
                  final && (ok ? "border-success" : "border-destructive"),
                )}
              />
              {e.type === "correct" && !final && (
                <button type="button" disabled={busy} onClick={() => void submit(true)} className={btnOutline}>{tr("grammar.alreadyCorrect")}</button>
              )}
            </div>
          )}

          {feedback?.kind === "typo" && (
            <div role="status" className="flex flex-col gap-1 rounded-2xl border border-warning/50 bg-warning/10 px-4 py-3">
              <b>{tr("grammar.typo")}</b>
              <p>{tr("grammar.typoHint")}</p>
            </div>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{tr("grammar.error")}</p>}

          {result ? (
            <div role="status" className={cn("flex flex-col gap-1.5 rounded-2xl border px-4 py-3", ok ? "border-success/40 bg-success/8" : "border-destructive/40 bg-destructive/6")}>
              <p>
                <b className={ok ? "text-success" : "text-destructive"}>{tr(ok ? "grammar.correct" : "grammar.wrong")}</b>
                {ok && result.xp > 0 && <b className="ml-2 text-primary-text">{fill(tr("grammar.xp"), { n: result.xp })}</b>}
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
                  {index + 1 >= N ? tr("grammar.toSummary") : <>{tr("grammar.nextQ")}<KbdHint keys="Enter" /></>}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end max-sm:[&>*]:flex-1">
              <button type="button" disabled={busy || !value.trim()} onClick={() => void submit()} className={btnPrimary}>
                {tr("grammar.check")}<KbdHint keys="Enter" />
              </button>
            </div>
          )}
        </div>
      </div>
      {nav.justMoved && <StepToast locale={locale} step={index + 1} onBack={nav.back} />}
    </div>
  );
}
