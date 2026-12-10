"use client";

import { useState, useTransition, type ComponentType } from "react";
import { initialDraft, STEP_COUNT, stepIsValid, toAnswers, type Draft } from "@exam-prep/shared";
import { t, validationMessages, type Locale } from "@exam-prep/i18n";
import { Button } from "@/shared/ui";
import { submitOnboarding } from "../api/onboarding-actions";
import { DifficultyStep, ExamDateStep, PlanStep, ReminderStep, TimeStep } from "./plan-steps";
import { ExperienceStep, ModuleStep, NameStep, PurposeStep, TargetStep } from "./profile-steps";
import type { StepProps } from "./step-props";

const STEPS: Record<number, { title: string; hint?: string; Body: ComponentType<StepProps> }> = {
  1: { title: "obQ1", Body: NameStep },
  2: { title: "obQ2", Body: PurposeStep },
  3: { title: "obQ3", Body: ModuleStep },
  4: { title: "obQ4", Body: ExperienceStep },
  5: { title: "obQ5", Body: TargetStep },
  6: { title: "obQ6", hint: "obQ6Hint", Body: DifficultyStep },
  7: { title: "obQ7", Body: ExamDateStep },
  8: { title: "obQ8", Body: TimeStep },
  9: { title: "obQ9", Body: PlanStep },
  10: { title: "obQ10", Body: ReminderStep },
};

export function Wizard({
  locale,
  initialName,
  daysPerWeek,
  today,
}: {
  locale: Locale;
  initialName: string;
  daysPerWeek: number;
  today: string;
}) {
  const [step, setStep] = useState(1);
  const [d, setD] = useState<Draft>(() => initialDraft(initialName));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (patch: Partial<Draft>) => setD((prev) => ({ ...prev, ...patch }));
  const tr = (key: string) => t(locale, key);
  const valid = stepIsValid(step, d, today);
  const current = STEPS[step] ?? STEPS[STEP_COUNT];
  const Body = current.Body;

  const finish = () =>
    start(async () => {
      const res = await submitOnboarding(toAnswers(d));
      if (res?.code) setError(validationMessages[locale][res.code] ?? tr("obSaveFailed"));
      else if (res?.failed) setError(tr("obSaveFailed"));
    });

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-4 sm:p-8">
      <header className="space-y-2">
        <p className="text-lg font-semibold text-primary-text">Exam Prep</p>
        <small className="text-muted-foreground">
          {tr("obStep")} {step}/{STEP_COUNT}
        </small>
        <div
          className="h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={STEP_COUNT}
        >
          <div className="h-full bg-primary transition-all" style={{ width: `${(step / STEP_COUNT) * 100}%` }} />
        </div>
      </header>
      <section className="flex-1 space-y-4">
        <h1 className="text-2xl font-semibold">{tr(current.title)}</h1>
        {current.hint && <p className="text-sm text-muted-foreground">{tr(current.hint)}</p>}
        <Body d={d} set={set} tr={tr} locale={locale} today={today} daysPerWeek={daysPerWeek} valid={valid} />
      </section>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <nav className="flex items-center justify-between">
        {step > 1 ? (
          <Button type="button" variant="outline" className="h-10" onClick={() => setStep(step - 1)}>
            {tr("obBack")}
          </Button>
        ) : (
          <span />
        )}
        {step < STEP_COUNT ? (
          <Button
            type="button"
            className="h-10"
            disabled={!valid}
            onClick={() => {
              setError(null);
              setStep(step + 1);
            }}
          >
            {tr("obNext")}
          </Button>
        ) : (
          <Button type="button" className="h-10" disabled={!valid || pending} onClick={finish}>
            {tr("obFinish")}
          </Button>
        )}
      </nav>
    </main>
  );
}
