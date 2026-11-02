import { z } from "zod";
import { DEFAULT_TIMEZONE } from "@/lib/constants";
import type { Database } from "@/lib/db/types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpdate = Partial<
  Omit<Database["public"]["Tables"]["profiles"]["Update"], "id" | "created_at">
>;

export function todayInTimezone(tz: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const band = z
  .number()
  .min(4.0)
  .max(9.0)
  .refine((n) => Number.isInteger(n * 2), "Band phải theo bước 0.5");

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
    current_band: band.nullable().optional(),
    exam_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((d) => d >= today, "Ngày thi phải ở tương lai")
      .nullable()
      .optional(),
    minutes_per_day: z
      .number()
      .int()
      .min(15, "Thời gian học mỗi ngày phải từ 15 đến 240 phút")
      .max(240, "Thời gian học mỗi ngày phải từ 15 đến 240 phút")
      .optional(),
    days_per_week: z.number().int().min(3).max(7).optional(),
    timezone: z.string().optional(),
    reminder_time: z.string().nullable().optional(),
    paused_until: z.string().nullable().optional(),
    locale: z.enum(["vi", "en"]).optional(),
    theme: z.enum(["system", "light", "dark"]).optional(),
    send_audio_to_ai: z.boolean().optional(),
    toeic_target: z.number().int().min(10).max(990).nullable().optional(),
    toeic_exam_date: z.string().nullable().optional(),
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
