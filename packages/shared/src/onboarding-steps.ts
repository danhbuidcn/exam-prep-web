import { reminderTime } from "./profile";
import { studyPlan } from "./study-plan";
import type { SurveyAnswers } from "./survey";

/** What the wizard holds while the user answers; turned into SurveyAnswers at the end. */
export type Draft = {
  display_name: string;
  purpose: SurveyAnswers["purpose"] | null;
  /** "unsure" is stored as academic. */
  ielts_module: SurveyAnswers["ielts_module"] | "unsure" | null;
  exam_experience: SurveyAnswers["exam_experience"] | null;
  current_band: number | null;
  target_overall: number;
  difficulties: SurveyAnswers["difficulties"];
  exam_date: string;
  no_exam_date: boolean;
  minutes_per_day: number;
  /** Months to finish the road in (Q35). */
  road_pace: 12 | 9 | 6;
  reminder_time: string;
};

export const STEP_COUNT = 10;

export function initialDraft(displayName: string): Draft {
  return {
    display_name: displayName,
    purpose: null,
    ielts_module: null,
    exam_experience: null,
    current_band: null,
    target_overall: 7.0,
    difficulties: [],
    exam_date: "",
    no_exam_date: false,
    minutes_per_day: 120,
    road_pace: 12,
    reminder_time: "20:00",
  };
}

/** True when "Continue" may be pressed on this step (1-based). */
export function stepIsValid(step: number, d: Draft, today: string): boolean {
  switch (step) {
    case 1: return d.display_name.trim().length > 0;
    case 2: return d.purpose !== null;
    case 3: return d.ielts_module !== null;
    case 4: return d.exam_experience !== null;
    case 6: return d.difficulties.length > 0;
    case 7: return d.no_exam_date || (d.exam_date !== "" && d.exam_date >= today);
    case 10: return reminderTime.safeParse(d.reminder_time).success;
    default: return true;
  }
}

/** The answers sent to the server (the server checks them again). */
export function toAnswers(d: Draft) {
  return {
    display_name: d.display_name.trim(),
    purpose: d.purpose,
    ielts_module: d.ielts_module === "general" ? "general" : "academic",
    exam_experience: d.exam_experience,
    current_band: d.exam_experience === "first" ? null : d.current_band,
    target_overall: d.target_overall,
    difficulties: d.difficulties,
    exam_date: d.no_exam_date || d.exam_date === "" ? null : d.exam_date,
    minutes_per_day: d.minutes_per_day,
    road_pace: d.road_pace,
    reminder_time: d.reminder_time,
  };
}

export function planFor(d: Draft, daysPerWeek: number, today: string) {
  const a = toAnswers(d);
  return studyPlan({
    minutesPerDay: a.minutes_per_day,
    daysPerWeek,
    currentBand: a.current_band,
    targetBand: a.target_overall,
    examDate: a.exam_date,
    today,
  });
}
