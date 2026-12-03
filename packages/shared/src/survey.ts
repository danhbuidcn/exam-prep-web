import { z } from "zod";
import { bandBetween, DIFFICULTIES, EXAM_EXPERIENCES, EXAM_PURPOSES, reminderTime, type ProfileUpdate } from "./profile";

/** Answers of the 10-step onboarding survey (step 9 only shows numbers, nothing to answer). */
export function makeSurveySchema(today: string) {
  return z.object({
    display_name: z.string().trim().min(1, "errNameRequired").max(50, "errNameRequired"),
    purpose: z.enum(EXAM_PURPOSES, "errChoiceRequired"),
    ielts_module: z.enum(["academic", "general"], "errChoiceRequired"),
    exam_experience: z.enum(EXAM_EXPERIENCES, "errChoiceRequired"),
    current_band: bandBetween(1.0, 9.0).nullable(),
    target_overall: bandBetween(5.5, 9.0),
    difficulties: z.array(z.enum(DIFFICULTIES)).min(1, "errChoiceRequired"),
    exam_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "errExamDatePast")
      .refine((d) => d >= today, "errExamDatePast")
      .nullable(),
    minutes_per_day: z.number().int().min(15, "errMinutesRange").max(240, "errMinutesRange"),
    road_pace: z.union([z.literal(12), z.literal(9), z.literal(6)]).optional(),
    reminder_time: reminderTime,
  });
}
export type SurveyAnswers = z.infer<ReturnType<typeof makeSurveySchema>>;

const clampBand = (n: number) => Math.min(9, Math.max(4, n));

/** Listening and Reading aim 0.5 above the overall band, Writing and Speaking 0.5 below. */
export function skillTargets(overall: number) {
  return {
    target_l: clampBand(overall + 0.5),
    target_r: clampBand(overall + 0.5),
    target_w: clampBand(overall - 0.5),
    target_s: clampBand(overall - 0.5),
  };
}

/** The body for `POST /me/onboarding`. */
export function toOnboardingPayload(a: SurveyAnswers): ProfileUpdate {
  return { ...a, ...skillTargets(a.target_overall) } as ProfileUpdate;
}
