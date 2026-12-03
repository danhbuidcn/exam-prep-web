// Q35: learn ahead. The pace (finish in 12 / 9 / 6 months) only sets a daily target; the next day opens as soon as the
// required items of the day are done. Pure functions: no database, no clock.
import curriculumJson from "../../../../content/road/curriculum.json";
import { dayNumber } from "../progress/streak";

const ROAD_TOTAL_DAYS: number = curriculumJson.days_total;

export const ROAD_PACES = [12, 9, 6] as const;
export type RoadPace = (typeof ROAD_PACES)[number];
export const DEFAULT_PACE: RoadPace = 12;
export const isRoadPace = (value: unknown): value is RoadPace => ROAD_PACES.includes(value as RoadPace);

/** Study days the whole road takes at each pace (12 months = one step a day). */
const PACE_DAYS: Record<RoadPace, number> = { 12: ROAD_TOTAL_DAYS, 9: 270, 6: 180 };
const RAMP_FROM = 7;
const RAMP_TO = 30;
const RAMP_DAYS = RAMP_TO - RAMP_FROM;
/** Steps lost to the slow start: days 1–30 add 30 + (r − 1) · (RAMP_DAYS + 1) / 2 steps, so the road takes (T − C) / (D − C) steps a day after day 30. */
const SLOW_START = RAMP_TO - (RAMP_DAYS + 1) / 2;

/** Steps to do on study day `n` (1-based): 1 a day for the first week, rising evenly to `r` on day 30, then `r`. */
export function paceRate(pace: RoadPace, n: number): number {
  const r = (ROAD_TOTAL_DAYS - SLOW_START) / (PACE_DAYS[pace] - SLOW_START);
  if (n <= RAMP_FROM) return 1;
  if (n <= RAMP_TO) return 1 + ((r - 1) * (n - RAMP_FROM)) / RAMP_DAYS;
  return r;
}

/** Steps planned by the end of study day `n`. */
export function paceCumulative(pace: RoadPace, n: number): number {
  let total = 0;
  for (let i = 1; i <= n; i++) total += paceRate(pace, i);
  return Math.floor(total + 1e-9);
}

/** Fewest steps that keep the streak on study day `n`. */
export const paceMinimum = (pace: RoadPace, n: number) => Math.max(1, Math.floor(paceRate(pace, Math.max(1, n)) + 1e-9));
/** Steps the screen suggests for study day `n`. */
export const paceTarget = (pace: RoadPace, n: number) => Math.max(1, Math.round(paceRate(pace, Math.max(1, n))));

/** Date `YYYY-MM-DD` shifted by `days` (UTC arithmetic: the strings are calendar days, not instants). */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export type PaceKind = "on" | "ahead" | "behind";
export type PaceStatus = {
  pace: RoadPace;
  /** Study day number counted from the first day with finished work, 0 before any. */
  studyDay: number;
  kind: PaceKind;
  /** Days ahead (+) or behind (−) the plan. */
  days: number;
  minimum: number;
  target: number;
  /** Steps finished today. */
  doneToday: number;
  /** `doneToday >= minimum`. */
  reached: boolean;
  /** Expected finish date `YYYY-MM-DD`. */
  finishOn: string;
};

/** Days that keep the streak: finished at least `paceMinimum` steps. */
export function qualifyingDays(pace: RoadPace, finished: ReadonlyMap<number, string>, first: string | null): Set<string> {
  const perDay = new Map<string, number>();
  for (const date of finished.values()) if (date) perDay.set(date, (perDay.get(date) ?? 0) + 1);
  const out = new Set<string>();
  for (const [date, count] of perDay) if (first && count >= paceMinimum(pace, dayNumber(date) - dayNumber(first) + 1)) out.add(date);
  return out;
}

/** `finished`: day number → local day it was finished on; `first`: first local day with any finished work. */
export function paceStatus(input: { pace: RoadPace; startDay: number; finished: ReadonlyMap<number, string>; first: string | null; today: string }): PaceStatus {
  const { pace, startDay, finished, first, today } = input;
  const studyDay = first ? dayNumber(today) - dayNumber(first) + 1 : 0;
  const doneToday = [...finished.values()].filter((d) => d === today).length;
  const minimum = paceMinimum(pace, studyDay);
  const reached = doneToday >= minimum;
  const steps = finished.size;
  // The study day the steps already done belong to, and the study day the whole road ends on.
  let equal = 0;
  while (equal < 1000 && paceCumulative(pace, equal + 1) <= steps) equal++;
  const need = Math.max(0, ROAD_TOTAL_DAYS - startDay + 1);
  let end = 1;
  while (end < 1000 && paceCumulative(pace, end) < need) end++;
  const days = studyDay ? equal - (studyDay - (reached ? 0 : 1)) : 0;
  const finishOn = addDays(today, Math.max(0, end - equal - (reached ? 0 : 1)));
  return { pace, studyDay, kind: days > 0 ? "ahead" : days < 0 ? "behind" : "on", days, minimum, target: paceTarget(pace, Math.max(1, studyDay)), doneToday, reached, finishOn };
}
