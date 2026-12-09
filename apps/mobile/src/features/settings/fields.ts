import { makeProfileUpdateSchema, type ProfileUpdate } from "@exam-prep/shared";
import { validationMessages, type ValidationCode } from "@exam-prep/i18n";

export type SettingsField = keyof ProfileUpdate;

const NUMBER_FIELDS: SettingsField[] = ["minutes_per_day", "days_per_week", "toeic_target"];
const NULLABLE_NUMBER: SettingsField[] = ["toeic_target"];

/** Used when zod fails for a reason that has no message of ours (e.g. "abc" is not a number). */
const FALLBACK: Partial<Record<SettingsField, ValidationCode>> = {
  minutes_per_day: "errMinutesRange",
  days_per_week: "errDaysRange",
  toeic_target: "errToeicRange",
  reminder_time: "errReminderRange",
  exam_date: "errExamDatePast",
  toeic_exam_date: "errExamDatePast",
};

/** Turns what the user typed into the value the API takes. An empty required number becomes NaN, so it fails its range rule. */
export function parseText(field: SettingsField, text: string): number | string | null {
  const value = text.trim();
  if (NUMBER_FIELDS.includes(field)) {
    if (value === "") return NULLABLE_NUMBER.includes(field) ? null : NaN;
    return Number(value);
  }
  return value === "" ? null : value;
}

/** Same shared rules as the web: returns the message code of the first error, or undefined when the value is fine. */
export function validateField(field: SettingsField, value: unknown, today: string): ValidationCode | undefined {
  const res = makeProfileUpdateSchema(today).safeParse({ [field]: value });
  if (res.success) return undefined;
  const message = res.error.issues[0]?.message ?? "";
  return message in validationMessages.vi ? (message as ValidationCode) : (FALLBACK[field] ?? "errBandRange");
}
