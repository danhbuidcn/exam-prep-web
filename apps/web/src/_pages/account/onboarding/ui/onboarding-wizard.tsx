"use client";

import { PaceOptions } from "@/components/road/pace-options";
import { useState, useTransition } from "react";
import { initialDraft, planFor, STEP_COUNT, stepIsValid, toAnswers, type Draft } from "@exam-prep/shared";
import { validationMessages } from "@exam-prep/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils";
import { t, type Locale } from "@exam-prep/i18n";
import { submitOnboarding } from "../api/onboarding-actions";

const PURPOSES = ["study", "immigration", "work", "personal"] as const;
const EXPERIENCES = ["first", "mock", "real"] as const;
const TARGET_BANDS = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];
const BAND_CHOICES = Array.from({ length: 17 }, (_, i) => 1 + i * 0.5);
const DIFFICULTIES = ["writing", "speaking", "listening", "reading", "time", "vocab"] as const;
const MINUTES = [15, 30, 60, 120];
const ROAD_PACES = [12, 9, 6] as const;
const SKILLS = [
  ["listening", 0.5],
  ["reading", 0.5],
  ["writing", -0.5],
  ["speaking", -0.5],
] as const;

const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((out, [k, v]) => out.replace(`{${k}}`, String(v)), text);
const clampBand = (n: number) => Math.min(9, Math.max(4, n));

function Option({ on, onClick, label, hint, multi }: { on: boolean; onClick: () => void; label: string; hint?: string; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "rounded-xl border p-4 text-left transition-colors hover:bg-muted",
        on && "border-primary bg-primary/10 ring-1 ring-primary",
      )}
    >
      <span className="block font-medium">{label}</span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </button>
  );
}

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

  const finish = () =>
    start(async () => {
      const res = await submitOnboarding(toAnswers(d));
      if (res?.code) setError(validationMessages[locale][res.code] ?? tr("obSaveFailed"));
      else if (res?.failed) setError(tr("obSaveFailed"));
    });

  const grid = "grid gap-3 sm:grid-cols-2";
  let title = "";
  let hint = "";
  let body: React.ReactNode = null;

  if (step === 1) {
    title = tr("obQ1");
    body = (
      <div className="space-y-1.5">
        <Label htmlFor="display_name">{tr("obName")}</Label>
        <Input
          id="display_name"
          value={d.display_name}
          maxLength={50}
          autoComplete="given-name"
          className="h-10"
          onChange={(e) => set({ display_name: e.target.value })}
        />
      </div>
    );
  } else if (step === 2) {
    title = tr("obQ2");
    body = (
      <div className={grid} role="radiogroup">
        {PURPOSES.map((p) => (
          <Option key={p} on={d.purpose === p} label={tr(`purpose.${p}`)} onClick={() => set({ purpose: p })} />
        ))}
      </div>
    );
  } else if (step === 3) {
    title = tr("obQ3");
    body = (
      <div className="grid gap-3" role="radiogroup">
        <Option on={d.ielts_module === "academic"} label={tr("moduleAcademic")} onClick={() => set({ ielts_module: "academic" })} />
        <Option on={d.ielts_module === "general"} label={tr("moduleGeneral")} onClick={() => set({ ielts_module: "general" })} />
        <Option
          on={d.ielts_module === "unsure"}
          label={tr("moduleUnsure")}
          hint={tr("moduleUnsureHint")}
          onClick={() => set({ ielts_module: "unsure" })}
        />
      </div>
    );
  } else if (step === 4) {
    title = tr("obQ4");
    body = (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
          {EXPERIENCES.map((x) => (
            <Option key={x} on={d.exam_experience === x} label={tr(`exp.${x}`)} onClick={() => set({ exam_experience: x })} />
          ))}
        </div>
        {d.exam_experience && d.exam_experience !== "first" && (
          <div className="space-y-1.5">
            <Label htmlFor="current_band">{tr("obCurrentBand")}</Label>
            <select
              id="current_band"
              className="h-10 w-full rounded-md border bg-background px-3"
              value={d.current_band ?? ""}
              onChange={(e) => set({ current_band: e.target.value === "" ? null : Number(e.target.value) })}
            >
              <option value="">{tr("obBandUnknown")}</option>
              {BAND_CHOICES.map((b) => (
                <option key={b} value={b}>
                  {b.toFixed(1)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    );
  } else if (step === 5) {
    title = tr("obQ5");
    body = (
      <div className="space-y-5">
        <div className="grid grid-cols-4 gap-3" role="radiogroup">
          {TARGET_BANDS.map((b) => (
            <Option key={b} on={d.target_overall === b} label={b.toFixed(1)} onClick={() => set({ target_overall: b })} />
          ))}
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">{tr("obSkillTargets")}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SKILLS.map(([skill, delta]) => (
              <li key={skill} className="rounded-lg border p-3 text-sm">
                <span className="block text-muted-foreground">{tr(`skill.${skill}`)}</span>
                <b className="text-lg">{clampBand(d.target_overall + delta).toFixed(1)}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  } else if (step === 6) {
    title = tr("obQ6");
    hint = tr("obQ6Hint");
    const toggle = (x: (typeof DIFFICULTIES)[number]) =>
      set({ difficulties: d.difficulties.includes(x) ? d.difficulties.filter((y) => y !== x) : [...d.difficulties, x] });
    body = (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {DIFFICULTIES.map((x) => (
          <Option key={x} multi on={d.difficulties.includes(x)} label={tr(`diff.${x}`)} onClick={() => toggle(x)} />
        ))}
      </div>
    );
  } else if (step === 7) {
    title = tr("obQ7");
    const past = d.exam_date !== "" && d.exam_date < today && !d.no_exam_date;
    const weeks = d.exam_date && !past ? Math.floor((Date.parse(d.exam_date) - Date.parse(today)) / 86_400_000 / 7) : null;
    body = (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <p className="font-medium">{tr("obExamDate")}</p>
          <DatePicker
            full
            value={d.exam_date}
            min={today}
            today={today}
            label={tr("obExamDate")}
            locale={locale}
            invalid={past}
            disabled={d.no_exam_date}
            onChange={(v) => set({ exam_date: v })}
          />
          {past && (
            <p role="alert" className="text-sm text-destructive">
              {validationMessages[locale].errExamDatePast}
            </p>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={d.no_exam_date}
            onChange={(e) => set({ no_exam_date: e.target.checked })}
          />
          {tr("obNoExamDate")}
        </label>
        {weeks !== null && <p className="rounded-lg bg-primary/10 p-3 text-sm">{fill(tr("obWeeksLeft"), { n: weeks })}</p>}
      </div>
    );
  } else if (step === 8) {
    title = tr("obQ8");
    body = (
      <div className="space-y-6">
        <div className={grid} role="radiogroup">
          {MINUTES.map((m) => (
            <Option
              key={m}
              on={d.minutes_per_day === m}
              label={fill(tr(m === 120 ? "obMinutesMore" : "obMinutes"), { n: m })}
              onClick={() => set({ minutes_per_day: m })}
            />
          ))}
        </div>
        <div className="space-y-2">
          <p className="font-medium">{tr("pace.surveyTitle")}</p>
          <p className="text-sm text-muted-foreground">{tr("pace.surveySub")}</p>
          <PaceOptions
            locale={locale}
            value={d.road_pace}
            onChange={(road_pace) => set({ road_pace })}
            options={ROAD_PACES.map((pace) => ({ pace }))}
          />
        </div>
      </div>
    );
  } else if (step === 9) {
    title = tr("obQ9");
    const plan = planFor(d, daysPerWeek, today);
    body = (
      <div className="space-y-4">
        <p className="text-3xl font-semibold">{fill(tr("obHoursPerWeek"), { n: plan.hoursPerWeek })}</p>
        {plan.veryAmbitious ? (
          <p role="status" className="rounded-lg bg-amber-500/15 p-3 text-sm">
            {fill(tr("obAmbitious"), {
              gain: plan.bandsToGain,
              min: plan.hoursNeeded.min,
              max: plan.hoursNeeded.max,
              have: plan.hoursAvailable ?? 0,
            })}
          </p>
        ) : (
          <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm">
            {tr("obEnough")}
          </p>
        )}
      </div>
    );
  } else {
    title = tr("obQ10");
    const bad = d.reminder_time.length === 5 && !valid;
    body = (
      <div className="space-y-1.5">
        <Label htmlFor="reminder_time">{tr("obReminder")}</Label>
        <Input
          id="reminder_time"
          inputMode="numeric"
          maxLength={5}
          value={d.reminder_time}
          aria-invalid={bad}
          className="h-10"
          onChange={(e) => set({ reminder_time: e.target.value })}
        />
        {!valid && d.reminder_time.length >= 4 && (
          <p role="alert" className="text-sm text-destructive">
            {validationMessages[locale].errReminderRange}
          </p>
        )}
      </div>
    );
  }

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
        <h1 className="text-2xl font-semibold">{title}</h1>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        {body}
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
