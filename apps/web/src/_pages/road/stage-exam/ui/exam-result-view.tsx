"use client";

import Link from "next/link";
import { Award, Repeat } from "lucide-react";
import type { UnitExamResult } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { UnitInfo } from "../model/use-stage-exam";
import { EXAM_BACK, ExamTop, btnOut, btnPri } from "./exam-chrome";

export function ExamResultView({
  unit,
  result,
  onRetry,
  locale,
}: {
  unit: UnitInfo;
  result: UnitExamResult;
  onRetry: () => void;
  locale: Locale;
}) {
  const passed = result.passed;
  const nextHref = passed && unit.nextUnit ? `/ielts/plan?unit=${unit.nextUnit}` : EXAM_BACK;
  return (
    <div className="min-h-dvh bg-background" data-testid="exam-result" data-passed={passed}>
      <ExamTop title={t(locale, "exam.title").split(" · ")[0]} inQuestion={false} locale={locale} />
      <main className="mx-auto flex max-w-xl flex-col items-center gap-3 p-6 text-center">
        <span className={cn("flex size-20 items-center justify-center rounded-full", passed ? "bg-exam/16" : "bg-warning/14 text-warning")}>
          {passed ? <Award className="size-10" aria-hidden /> : <Repeat className="size-10" aria-hidden />}
        </span>
        <h1 className="text-2xl font-semibold">{fill(t(locale, passed ? "exam.pass.title" : "exam.fail.title"), { u: unit.no })}</h1>
        <p className="text-xl">
          <b className="text-3xl tabular-nums">{fill(t(locale, "exam.score"), { s: result.score, n: result.total, p: result.percent })}</b>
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
            <button type="button" onClick={onRetry} className={btnPri} data-testid="exam-retry">
              {t(locale, "exam.retry")}
            </button>
            <Link href={EXAM_BACK} className={btnOut}>
              {t(locale, "exam.normal")}
            </Link>
          </>
        )}
      </main>
    </div>
  );
}
