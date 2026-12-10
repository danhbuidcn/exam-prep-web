"use client";

import Link from "next/link";
import { Check, Clock, Loader2, Play, Repeat } from "lucide-react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { UnitInfo } from "../model/use-stage-exam";
import { EXAM_BACK, ExamTop, btnOut, btnPri } from "./exam-chrome";

export function ExamIntro({
  unit,
  loading,
  error,
  onStart,
  locale,
}: {
  unit: UnitInfo;
  loading: boolean;
  error: string | null;
  onStart: () => void;
  locale: Locale;
}) {
  const rules = [
    { icon: Play, text: fill(t(locale, "exam.rule.mix"), { q: unit.questions }) },
    { icon: Clock, text: fill(t(locale, "exam.rule.time"), { m: unit.minutes }) },
    { icon: Check, text: fill(t(locale, "exam.rule.pass"), { p: Math.ceil(unit.questions * 0.8 - 1e-9), q: unit.questions }) },
    { icon: Repeat, text: t(locale, "exam.rule.fail") },
  ];
  return (
    <div className="min-h-dvh bg-background" data-testid="exam-intro">
      <ExamTop title={t(locale, "exam.introTitle")} inQuestion={false} locale={locale} />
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
        <button type="button" onClick={onStart} disabled={loading} className={btnPri} data-testid="exam-start">
          {loading ? <Loader2 className="size-[18px] animate-spin" aria-hidden /> : <Play className="size-[18px]" aria-hidden />}
          {t(locale, "exam.start")}
        </button>
        <Link href={EXAM_BACK} className={btnOut}>
          {t(locale, "exam.later")}
        </Link>
      </main>
    </div>
  );
}
