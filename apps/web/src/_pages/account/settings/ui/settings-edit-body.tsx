"use client";

import { DatePicker, Input } from "@/shared/ui";
import type { Locale } from "@exam-prep/i18n";
import { SKILLS } from "../model/settings-options";

export type Edit = "minutes_per_day" | "days_per_week" | "toeic_target" | "reminder_time" | "exam_date" | "toeic_exam_date" | "skills";

const NUMBER_LIMITS: Partial<Record<Edit, { min: number; max: number; step: number }>> = {
  minutes_per_day: { min: 15, max: 240, step: 5 },
  days_per_week: { min: 3, max: 7, step: 1 },
  toeic_target: { min: 10, max: 990, step: 5 },
};
export const EDIT_TITLE: Record<Edit, string> = {
  minutes_per_day: "minutesPerDay",
  days_per_week: "daysPerWeek",
  toeic_target: "toeicTarget",
  reminder_time: "reminderTime",
  exam_date: "ieltsExamDate",
  toeic_exam_date: "toeicExamDate",
  skills: "bandSkills",
};

export function EditBody({
  editing,
  value,
  setValue,
  skills,
  setSkills,
  error,
  today,
  locale,
  tr,
}: {
  editing: Edit;
  value: string;
  setValue: (v: string) => void;
  skills: Record<string, number>;
  setSkills: (update: (s: Record<string, number>) => Record<string, number>) => void;
  error: string | null;
  today: string;
  locale: Locale;
  tr: (key: string) => string;
}) {
  if (editing === "skills") {
    return (
      <div className="mt-2">
        {SKILLS.map(([f, key]) => {
          const step = (d: number) => setSkills((s) => ({ ...s, [f]: Math.min(9, Math.max(4, s[f] + d)) }));
          const stepButton = (d: number, sign: string, aria: string) => (
            <button
              type="button"
              onClick={() => step(d)}
              aria-label={tr(aria).replace("{name}", tr(key))}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-input bg-card text-lg"
            >
              {sign}
            </button>
          );
          return (
            <div key={f} className="flex items-center justify-between gap-3 border-t py-2.5 first:border-t-0">
              <span className="min-w-0 flex-1">{tr(key)}</span>
              <span className="flex items-center gap-1">
                {stepButton(-0.5, "−", "decrease")}
                <b className="min-w-10 text-center tabular-nums">{skills[f]?.toFixed(1)}</b>
                {stepButton(0.5, "+", "increase")}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  if (editing === "exam_date" || editing === "toeic_exam_date") {
    return (
      <div className="mt-1 font-medium">
        {tr(EDIT_TITLE[editing])}
        <div className="mt-1.5">
          <DatePicker
            full
            value={value}
            min={today}
            today={today}
            label={tr(EDIT_TITLE[editing])}
            locale={locale}
            invalid={!!error}
            onChange={setValue}
          />
        </div>
        {value && (
          <button
            type="button"
            onClick={() => setValue("")}
            className="mt-3 h-12 w-full rounded-lg font-medium text-destructive hover:bg-muted"
          >
            {tr("clearExamDate")}
          </button>
        )}
      </div>
    );
  }
  const limits = NUMBER_LIMITS[editing];
  return (
    <label className="mt-1 block font-medium">
      {tr(EDIT_TITLE[editing])}
      <Input
        autoFocus
        type={limits ? "number" : "text"}
        inputMode="numeric"
        {...(limits ?? { maxLength: 5, placeholder: "HH:MM", autoComplete: "off" })}
        value={value}
        aria-invalid={!!error}
        onChange={(e) => setValue(e.target.value)}
        className="mt-1.5 h-12 rounded-lg bg-card px-3 dark:bg-card"
      />
    </label>
  );
}
