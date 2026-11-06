import { z } from "zod";
import { DEFAULT_TIMEZONE } from "./constants";
import type { Database } from "./db-types";

type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
type Without<T, K extends PropertyKey> = Omit<T, K | "user_id" | "created_at">;

/** One flat object built from profiles, user_settings, ielts_profiles and toeic_profiles (see repo.ts). */
export type Profile = Row<"profiles"> &
  Without<Row<"user_settings">, never> &
  Without<Row<"ielts_profiles">, "module"> & {
    ielts_module: Row<"ielts_profiles">["module"];
    toeic_target: Row<"toeic_profiles">["target_score"];
    toeic_exam_date: Row<"toeic_profiles">["exam_date"];
  };
export type ProfileUpdate = Partial<Omit<Profile, "id" | "created_at" | "ai_daily_limit">>;

export function todayInTimezone(tz: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const bandStep = (n: number) => Number.isInteger(n * 2);

/** A band in steps of 0.5 within [min, max]. */
export const bandBetween = (min: number, max: number) =>
  z.number().min(min, "errBandRange").max(max, "errBandRange").refine(bandStep, "errBandStep");

const band = bandBetween(4.0, 9.0);

/** `HH:MM` (or `HH:MM:SS` as the database returns it) between 08:00 and 22:00. */
export const reminderTime = z
  .string()
  .regex(/^\d{2}:\d{2}(:00)?$/, "errReminderRange")
  .refine((t) => t.slice(0, 5) >= "08:00" && t.slice(0, 5) <= "22:00", "errReminderRange");

export const EXAM_PURPOSES = ["study", "immigration", "work", "personal"] as const;
export const EXAM_EXPERIENCES = ["first", "mock", "real"] as const;
export const DIFFICULTIES = ["writing", "speaking", "listening", "reading", "time", "vocab"] as const;

export function makeProfileUpdateSchema(today: string) {
  return z.object({
    display_name: z.string().nullable().optional(),
    program: z.enum(["ielts", "toeic"]).optional(),
    ielts_module: z.enum(["academic", "general"]).optional(),
    target_overall: band.nullable().optional(),
    target_l: band.nullable().optional(),
    target_r: band.nullable().optional(),
    target_w: band.nullable().optional(),
    target_s: band.nullable().optional(),
    current_band: bandBetween(1.0, 9.0).nullable().optional(),
    purpose: z.enum(EXAM_PURPOSES).nullable().optional(),
    exam_experience: z.enum(EXAM_EXPERIENCES).nullable().optional(),
    difficulties: z.array(z.enum(DIFFICULTIES)).optional(),
    exam_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((d) => d >= today, "errExamDatePast")
      .nullable()
      .optional(),
    minutes_per_day: z
      .number()
      .int()
      .min(15, "errMinutesRange")
      .max(240, "errMinutesRange")
      .optional(),
    days_per_week: z.number().int().min(3, "errDaysRange").max(7, "errDaysRange").optional(),
    timezone: z.string().optional(),
    reminder_time: reminderTime.nullable().optional(),
    paused_until: z.string().nullable().optional(),
    locale: z.enum(["vi", "en"]).optional(),
    theme: z.enum(["system", "light", "dark"]).optional(),
    send_audio_to_ai: z.boolean().optional(),
    toeic_target: z.number().int().min(10, "errToeicRange").max(990, "errToeicRange").nullable().optional(),
    toeic_exam_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((d) => d >= today, "errExamDatePast")
      .nullable()
      .optional(),
    onboarded_at: z.string().nullable().optional(),
  });
}

/** Validates against "today" computed at parse time in DEFAULT_TIMEZONE. */
export const profileUpdateSchema = {
  parse: (v: unknown): ProfileUpdate =>
    makeProfileUpdateSchema(todayInTimezone()).parse(v) as ProfileUpdate,
  safeParse: (v: unknown) =>
    makeProfileUpdateSchema(todayInTimezone()).safeParse(v),
};

/** `YYYY-MM-DD` plus a number of days. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
