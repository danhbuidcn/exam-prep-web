"use client";

import Link from "next/link";
import { useState } from "react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { useStageExam, type UnitInfo } from "../model/use-stage-exam";
import { EXAM_BACK, ExamTop, btnPri } from "./exam-chrome";
import { ExamIntro } from "./exam-intro";
import { ExamQuestionView } from "./exam-question";
import { ExamResultView } from "./exam-result-view";

export function ExamRunner({ locale, allowed: allowedNow, unit: unitNow }: { locale: Locale; allowed: boolean; unit: UnitInfo | null }) {
  const [{ allowed, unit }] = useState(() => ({ allowed: allowedNow, unit: unitNow }));
  const run = useStageExam(unit, locale);
  const { stage, exam, result, error, start } = run;

  if (!allowed || !unit) {
    return (
      <div className="min-h-dvh bg-background" data-testid="exam-cannot">
        <ExamTop title={t(locale, "exam.introTitle")} inQuestion={false} locale={locale} />
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-6 text-center">
          <p>{t(locale, "exam.cannot")}</p>
          <Link href={EXAM_BACK} className={btnPri}>
            {t(locale, "exam.toMap")}
          </Link>
        </main>
      </div>
    );
  }

  const title = fill(t(locale, "exam.title"), { u: unit.no, topic: unit.topic });
  const total = exam?.questions.length ?? unit.questions;

  if (stage === "intro" || stage === "loading") {
    return <ExamIntro unit={unit} loading={stage === "loading"} error={error} onStart={start} locale={locale} />;
  }
  if (stage === "result" && result) return <ExamResultView unit={unit} result={result} onRetry={start} locale={locale} />;
  return <ExamQuestionView run={run} title={title} total={total} locale={locale} />;
}
