"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Award, Check, ChevronLeft, Clock, Loader2, Play, Repeat, X } from "lucide-react";
import type { ExamQuestion, UnitExam, UnitExamResult } from "@exam-prep/core";
import { ROAD_DAY_JUST_KEY } from "@/components/road/road-node";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { finishExamAction, startExamAction } from "../api/stage-exam-actions";
import { TAKE_COLUMN } from "@/components/take/stage";

type UnitInfo = { no: number; topic: string; lastDay: number; nextUnit: number | null; questions: number; minutes: number };
type Stage = "intro" | "loading" | "question" | "grading" | "result";

const btn = "inline-flex h-14 w-full items-center justify-center gap-2 rounded-full text-base font-semibold disabled:opacity-50";
const btnPri = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/85");
const btnOut = cn(btn, "border bg-card hover:bg-muted");
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function ExamRunner({ locale, allowed: allowedNow, unit: unitNow }: { locale: Locale; allowed: boolean; unit: UnitInfo | null }) {
  const [{ allowed, unit }] = useState(() => ({ allowed: allowedNow, unit: unitNow }));
  const [stage, setStage] = useState<Stage>("intro");
  const [exam, setExam] = useState<UnitExam | null>(null);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<UnitExamResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const graded = useRef(false);
  const back = "/ielts/plan";

  const start = async () => {
    if (!unit) return;
    setStage("loading");
    setError(null);
    graded.current = false;
    const res = await startExamAction(unit.no);
    if (!res.ok) {
      setError(t(locale, "exam.error"));
      return setStage("intro");
    }
    setExam(res.exam);
    setPicks(Array(res.exam.questions.length).fill(null));
    setIndex(0);
    setLeft(res.exam.minutes * 60);
    setStage("question");
  };

  const finish = useCallback(
    async (finalPicks: (number | null)[]) => {
      if (!exam || graded.current) return;
      graded.current = true;
      setStage("grading");
      const res = await finishExamAction(exam.id, finalPicks);
      if (!res.ok) {
        graded.current = false;
        setError(t(locale, "exam.gradeError"));
        return setStage("question");
      }
      setResult(res.result);
      if (res.result.passed && unit) {
        try {
          sessionStorage.setItem(ROAD_DAY_JUST_KEY, JSON.stringify({ day: unit.lastDay, key: `d${unit.lastDay}i1`, allDone: true }));
        } catch {}
      }
      setStage("result");
    },
    [exam, locale, unit],
  );

  useEffect(() => {
    if (stage !== "question") return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [stage]);
  useEffect(() => {
    if (stage === "question" && left === 0 && exam) void finish(picks);
  }, [stage, left, exam, picks, finish]);

  const top = (title: string, timer?: number) => (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-card px-4">
      <Link href={back} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold" data-testid="exam-exit">
        <ChevronLeft className="size-[18px]" aria-hidden />
        {t(locale, stage === "question" ? "exam.exit" : "exam.back")}
      </Link>
      <span className="min-w-0 flex-1 truncate text-center text-sm font-semibold">{title}</span>
      {timer != null ? (
        <span
          className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums"
          aria-label={t(locale, "exam.timeLeft")}
          data-testid="exam-timer"
        >
          <Clock className="size-4" aria-hidden />
          {clock(timer)}
        </span>
      ) : (
        <span className="w-16" />
      )}
    </header>
  );

  if (!allowed || !unit) {
    return (
      <div className="min-h-dvh bg-background" data-testid="exam-cannot">
        {top(t(locale, "exam.introTitle"))}
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-6 text-center">
          <p>{t(locale, "exam.cannot")}</p>
          <Link href={back} className={btnPri}>
            {t(locale, "exam.toMap")}
          </Link>
        </main>
      </div>
    );
  }

  const title = fill(t(locale, "exam.title"), { u: unit.no, topic: unit.topic });
  const total = exam?.questions.length ?? unit.questions;

  if (stage === "intro" || stage === "loading") {
    const rules = [
      { icon: Play, text: fill(t(locale, "exam.rule.mix"), { q: unit.questions }) },
      { icon: Clock, text: fill(t(locale, "exam.rule.time"), { m: unit.minutes }) },
      { icon: Check, text: fill(t(locale, "exam.rule.pass"), { p: Math.ceil(unit.questions * 0.8 - 1e-9), q: unit.questions }) },
      { icon: Repeat, text: t(locale, "exam.rule.fail") },
    ];
    return (
      <div className="min-h-dvh bg-background" data-testid="exam-intro">
        {top(t(locale, "exam.introTitle"))}
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-4 sm:p-6">
          <header className="flex flex-col gap-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {fill(t(locale, "exam.unitLine"), { u: unit.no }) + " · " + unit.topic}
            </p>
            <h1 className="text-2xl font-semibold">{t(locale, "exam.introTitle")}</h1>
            <p className="text-sm text-muted-foreground">{t(locale, "exam.introSub")}</p>
          </header>
          <ul className="flex flex-col gap-2.5">
            {rules.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 rounded-2xl border bg-card px-4 py-3 leading-6">
                <Icon className="mt-1 size-[18px] flex-none text-primary" aria-hidden />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button type="button" onClick={start} disabled={stage === "loading"} className={btnPri} data-testid="exam-start">
            {stage === "loading" ? (
              <Loader2 className="size-[18px] animate-spin" aria-hidden />
            ) : (
              <Play className="size-[18px]" aria-hidden />
            )}
            {t(locale, "exam.start")}
          </button>
          <Link href={back} className={btnOut}>
            {t(locale, "exam.later")}
          </Link>
        </main>
      </div>
    );
  }

  if (stage === "result" && result) {
    const passed = result.passed;
    const nextHref = passed && unit.nextUnit ? `/ielts/plan?unit=${unit.nextUnit}` : back;
    return (
      <div className="min-h-dvh bg-background" data-testid="exam-result" data-passed={passed}>
        {top(t(locale, "exam.title").split(" · ")[0])}
        <main className="mx-auto flex max-w-xl flex-col items-center gap-3 p-6 text-center">
          <span
            className={cn("flex size-20 items-center justify-center rounded-full", passed ? "bg-exam/16" : "bg-warning/14 text-warning")}
          >
            {passed ? <Award className="size-10" aria-hidden /> : <Repeat className="size-10" aria-hidden />}
          </span>
          <h1 className="text-2xl font-semibold">{fill(t(locale, passed ? "exam.pass.title" : "exam.fail.title"), { u: unit.no })}</h1>
          <p className="text-xl">
            <b className="text-3xl tabular-nums">
              {fill(t(locale, "exam.score"), { s: result.score, n: result.total, p: result.percent })}
            </b>
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={result.percent}
            className="relative h-3 w-full max-w-sm rounded-full bg-muted"
          >
            <i className={cn("block h-full rounded-full", passed ? "bg-success" : "bg-warning")} style={{ width: `${result.percent}%` }} />
            <em className="absolute -top-1 h-5 w-0.5 bg-foreground" style={{ left: "80%" }} aria-hidden />
          </div>
          <p className="text-sm text-muted-foreground">{fill(t(locale, "exam.need"), { p: result.passScore, n: result.total })}</p>
          {passed ? (
            <>
              <p className="text-sm text-muted-foreground">
                {fill(t(locale, "exam.pass.body"), { u: unit.no })}{" "}
                {result.current <= 364 && fill(t(locale, "exam.pass.opened"), { d: result.current })}
              </p>
              <Link href={nextHref} className={btnPri} data-testid="exam-map">
                {t(locale, "exam.toMap")}
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {fill(t(locale, "exam.fail.weak"), { g: result.wrong.grammar, v: result.wrong.vocab })}
              </p>
              <p className="text-sm text-muted-foreground">{t(locale, "exam.fail.body")}</p>
              <button type="button" onClick={start} className={btnPri} data-testid="exam-retry">
                {t(locale, "exam.retry")}
              </button>
              <Link href={back} className={btnOut}>
                {t(locale, "exam.normal")}
              </Link>
            </>
          )}
        </main>
      </div>
    );
  }

  const q: ExamQuestion | undefined = exam?.questions[index];
  if (!q) return null;
  const picked = picks[index];
  const answered = picked != null;
  const last = index + 1 >= total;
  const pick = (k: number) => {
    if (answered) return;
    setPicks((old) => old.map((p, i) => (i === index ? k : p)));
  };
  const next = () => {
    if (last) void finish(picks);
    else setIndex((i) => i + 1);
  };
  return (
    <div className="min-h-dvh bg-background" data-testid="exam-question">
      {top(title, left)}
      <div className="flex items-center gap-3 border-b bg-card px-4 py-2 text-sm font-semibold">
        <span data-testid="exam-count">{fill(t(locale, "exam.q"), { i: index + 1, n: total })}</span>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index}
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <i className="block h-full rounded-full bg-primary" style={{ width: `${(index / total) * 100}%` }} />
        </div>
      </div>
      <main className={cn(TAKE_COLUMN, "mx-auto flex flex-col gap-3 p-4 sm:p-6")}>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {t(locale, q.kind === "vocab" ? "exam.vocabTag" : "exam.grammarTag")}
        </p>
        <h2 className="text-xl font-semibold leading-7" data-testid="exam-prompt">
          {q.kind === "vocab" ? fill(t(locale, "exam.wordQ"), { w: q.prompt }) : q.prompt}
        </h2>
        <div role="group" className="flex flex-col gap-2.5">
          {q.options.map((option, k) => {
            const right = answered && k === q.answer;
            const wrong = answered && k === picked && k !== q.answer;
            return (
              <button
                key={k}
                type="button"
                disabled={answered}
                onClick={() => pick(k)}
                data-testid="exam-option"
                data-right={right || undefined}
                className={cn(
                  "flex min-h-14 items-center gap-3 rounded-2xl border-2 bg-card px-4 py-2 text-left",
                  !answered && "hover:border-primary",
                  right && "border-success bg-success/10",
                  wrong && "border-warning bg-warning/10",
                  !right && !wrong && "border-border",
                )}
              >
                <span className="flex size-7 flex-none items-center justify-center rounded-lg bg-muted text-[13px] font-semibold">
                  {String.fromCharCode(65 + k)}
                </span>
                <span className="min-w-0 flex-1">{option}</span>
                {right && <Check className="size-[18px] text-success" aria-hidden />}
                {wrong && <X className="size-[18px] text-warning" aria-hidden />}
              </button>
            );
          })}
        </div>
        {answered && (
          <p role="status" className={cn("text-sm font-semibold", picked === q.answer ? "text-success" : "text-warning")}>
            {picked === q.answer ? t(locale, "exam.right") : fill(t(locale, "exam.wrong"), { a: q.options[q.answer] })}
            {q.explanation && <span className="mt-1 block font-normal text-muted-foreground">{q.explanation}</span>}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <button type="button" onClick={next} disabled={!answered || stage === "grading"} className={btnPri} data-testid="exam-next">
          {stage === "grading" && <Loader2 className="size-[18px] animate-spin" aria-hidden />}
          {t(locale, stage === "grading" ? "exam.grading" : last ? "exam.finish" : "exam.next")}
        </button>
      </main>
    </div>
  );
}
