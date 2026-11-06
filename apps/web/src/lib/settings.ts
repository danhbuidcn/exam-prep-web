import { makeProfileUpdateSchema, validationMessages, type Profile, type ProfileUpdate, type ValidationCode } from "@exam-prep/shared";

/** The fields of the Settings form, as the strings the inputs hold. */
export type SettingsDraft = {
  target_overall: string;
  target_l: string;
  target_r: string;
  target_w: string;
  target_s: string;
  ielts_module: "academic" | "general";
  exam_date: string;
  toeic_target: string;
  toeic_exam_date: string;
  minutes_per_day: string;
  days_per_week: string;
  timezone: string;
  reminder_time: string;
};
export type SettingsField = keyof SettingsDraft;
export type SettingsErrors = Partial<Record<SettingsField, ValidationCode>>;

const str = (v: string | number | null | undefined) => (v == null ? "" : String(v));

export function draftFromProfile(p: Profile): SettingsDraft {
  return {
    target_overall: str(p.target_overall),
    target_l: str(p.target_l),
    target_r: str(p.target_r),
    target_w: str(p.target_w),
    target_s: str(p.target_s),
    ielts_module: p.ielts_module === "general" ? "general" : "academic",
    exam_date: str(p.exam_date),
    toeic_target: str(p.toeic_target),
    toeic_exam_date: str(p.toeic_exam_date),
    minutes_per_day: str(p.minutes_per_day),
    days_per_week: str(p.days_per_week),
    timezone: p.timezone,
    reminder_time: str(p.reminder_time).slice(0, 5),
  };
}

const num = (s: string) => (s.trim() === "" ? null : Number(s));
const orNull = (s: string) => (s === "" ? null : s);

export function toPatch(d: SettingsDraft): ProfileUpdate {
  return {
    target_overall: num(d.target_overall),
    target_l: num(d.target_l),
    target_r: num(d.target_r),
    target_w: num(d.target_w),
    target_s: num(d.target_s),
    ielts_module: d.ielts_module,
    exam_date: orNull(d.exam_date),
    toeic_target: num(d.toeic_target),
    toeic_exam_date: orNull(d.toeic_exam_date),
    // An empty box becomes NaN here and fails the range rule.
    minutes_per_day: d.minutes_per_day.trim() === "" ? NaN : Number(d.minutes_per_day),
    days_per_week: d.days_per_week.trim() === "" ? NaN : Number(d.days_per_week),
    timezone: d.timezone,
    reminder_time: orNull(d.reminder_time),
  };
}

const FALLBACK: Partial<Record<SettingsField, ValidationCode>> = {
  minutes_per_day: "errMinutesRange",
  days_per_week: "errDaysRange",
  toeic_target: "errToeicRange",
  reminder_time: "errReminderRange",
  exam_date: "errExamDatePast",
  toeic_exam_date: "errExamDatePast",
};

/** Same rules on the client (to show errors under the boxes) and on the server (before saving). */
export function validateSettings(d: SettingsDraft, today: string): SettingsErrors {
  const res = makeProfileUpdateSchema(today).safeParse(toPatch(d));
  const errors: SettingsErrors = {};
  if (res.success) return errors;
  for (const issue of res.error.issues) {
    const field = issue.path[0] as SettingsField;
    if (errors[field]) continue;
    errors[field] = issue.message in validationMessages.vi ? (issue.message as ValidationCode) : (FALLBACK[field] ?? "errBandRange");
  }
  return errors;
}

/** `YYYY-MM-DD` plus a number of days. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
