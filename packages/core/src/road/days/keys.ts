import curriculumJson from "../../../../../content/road/curriculum.json";

export type DayItemKind =
  | "pronunciation" | "grammar" | "vocab_new" | "vocab_review" | "reading" | "listening" | "speaking" | "speaking_p1" | "mistake_log"
  | "shadowing" | "writing_task1" | "writing_task2" | "dictation" | "weekly_check" | "grammar_check" | "foundation_check"
  | "listening_graded" | "reading_graded" | "question_type_lesson" | "writing_sentence" | "writing_paragraph" | "writing_rewrite" | "milestone_check";
export type DayTier = "pre" | "foundation" | "format" | "precision";
export type CurriculumItem = { kind: DayItemKind; ref: string | string[]; minutes: number; required: boolean; title_vi: string; review?: string[] };
export type CurriculumDay = { day: number; tier: DayTier; unit: number; step: number; title_vi: string; goal_vi: string; items: CurriculumItem[] };
export type CurriculumUnit = { unit: number; tier: DayTier; topic: string; topic_vi: string; focus_vi: string; first_day: number; last_day: number };
export type CurriculumMilestone = { m: number; band: number; unit: number; day: number };
export type Curriculum = { days_total: number; tiers: { code: DayTier; name_vi: string }[]; milestones: CurriculumMilestone[]; units: CurriculumUnit[]; days: CurriculumDay[] };

export const curriculum = curriculumJson as unknown as Curriculum;
export const ROAD_TOTAL_DAYS = curriculum.days_total;
/** First and last day of each tier (pre 1–40, foundation 41–141, …), in road order. */
export const ROAD_TIER_RANGES: { tier: DayTier; first: number; last: number }[] = curriculum.tiers.map((t) => {
  const days = curriculum.days.filter((d) => d.tier === t.code);
  return { tier: t.code, first: days[0].day, last: days[days.length - 1].day };
});

/** Key of item `index` (0-based) of `day`, as stored in `road_item_progress`. */
export const dayItemKey = (day: number, index: number) => `d${day}i${index + 1}`;
export const KEY = /^d(\d{1,3})i([1-9])$/;
export const isDayItemKey = (value: string) => KEY.test(value);
export function parseDayItemKey(key: string): { day: number; index: number } | null {
  const m = KEY.exec(key);
  return m ? { day: Number(m[1]), index: Number(m[2]) - 1 } : null;
}

/** Band a learner reports → first unit of the road (36 units): below 4 or unknown → 1, 4.0 → 5, 4.5 → 8, 5.0 → 15, 5.5 → 21, 6.0 → 27, 6.5 and up → 32. */
export function startUnitForBand(band: number | null): number {
  if (band == null || band < 4) return 1;
  if (band >= 6.5) return 32;
  if (band >= 6) return 27;
  if (band >= 5.5) return 21;
  if (band >= 5) return 15;
  if (band >= 4.5) return 8;
  return 5;
}
export const startDayForBand = (band: number | null): number => curriculum.units[startUnitForBand(band) - 1].first_day;

/** Where finished items stand: item key → local day it was finished on (`YYYY-MM-DD`). */
export type DoneOn = ReadonlyMap<string, string>;

export const dayOf = (day: number): CurriculumDay | null => curriculum.days[day - 1] ?? null;

export function requiredDone(day: CurriculumDay, doneOn: DoneOn): boolean {
  return day.items.every((item, i) => !item.required || doneOn.has(dayItemKey(day.day, i)));
}

/** First day from `startDay` whose required items are not all done (Q35: the next day opens at once); `ROAD_TOTAL_DAYS + 1` once the whole road is. */
export function currentDay(startDay: number, doneOn: DoneOn): number {
  let day = Math.max(1, startDay);
  while (day <= ROAD_TOTAL_DAYS && requiredDone(dayOf(day)!, doneOn)) day += 1;
  return day;
}
