"use client";

import { planFor } from "@exam-prep/shared";
import { validationMessages } from "@exam-prep/i18n";
import { PaceOptions } from "@/features/study-pace";
import { DatePicker, Input, Label } from "@/shared/ui";
import type { StepProps } from "./step-props";
import { GRID, Option, fill } from "./wizard-option";

const DIFFICULTIES = ["writing", "speaking", "listening", "reading", "time", "vocab"] as const;
const MINUTES = [15, 30, 60, 120];
const ROAD_PACES = [12, 9, 6] as const;

export function DifficultyStep({ d, set, tr }: StepProps) {
  const toggle = (x: (typeof DIFFICULTIES)[number]) =>
    set({ difficulties: d.difficulties.includes(x) ? d.difficulties.filter((y) => y !== x) : [...d.difficulties, x] });
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {DIFFICULTIES.map((x) => (
        <Option key={x} multi on={d.difficulties.includes(x)} label={tr(`diff.${x}`)} onClick={() => toggle(x)} />
      ))}
    </div>
  );
}

export function ExamDateStep({ d, set, tr, locale, today }: StepProps) {
  const past = d.exam_date !== "" && d.exam_date < today && !d.no_exam_date;
  const weeks = d.exam_date && !past ? Math.floor((Date.parse(d.exam_date) - Date.parse(today)) / 86_400_000 / 7) : null;
  return (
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
}

export function TimeStep({ d, set, tr, locale }: StepProps) {
  return (
    <div className="space-y-6">
      <div className={GRID} role="radiogroup">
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
}

export function PlanStep({ d, tr, today, daysPerWeek }: StepProps) {
  const plan = planFor(d, daysPerWeek, today);
  return (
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
}

export function ReminderStep({ d, set, tr, locale, valid }: StepProps) {
  const bad = d.reminder_time.length === 5 && !valid;
  return (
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
