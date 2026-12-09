import curriculumJson from "../../../../content/road/curriculum.json";
import { dayNumber } from "../progress/streak";

const ROAD_TOTAL_DAYS: number = curriculumJson.days_total;

export const ROAD_PACES = [12, 9, 6] as const;
export type RoadPace = (typeof ROAD_PACES)[number];
export const DEFAULT_PACE: RoadPace = 12;
export const isRoadPace = (value: unknown): value is RoadPace => ROAD_PACES.includes(value as RoadPace);

const PACE_DAYS: Record<RoadPace, number> = { 12: ROAD_TOTAL_DAYS, 9: 270, 6: 180 };
const RAMP_FROM = 7;
const RAMP_TO = 30;
const RAMP_DAYS = RAMP_TO - RAMP_FROM;
const SLOW_START = RAMP_TO - (RAMP_DAYS + 1) / 2;

export function paceRate(pace: RoadPace, n: number): number {
  const r = (ROAD_TOTAL_DAYS - SLOW_START) / (PACE_DAYS[pace] - SLOW_START);
  if (n <= RAMP_FROM) return 1;
  if (n <= RAMP_TO) return 1 + ((r - 1) * (n - RAMP_FROM)) / RAMP_DAYS;
  return r;
}

export function paceCumulative(pace: RoadPace, n: number): number {
  let total = 0;
  for (let i = 1; i <= n; i++) total += paceRate(pace, i);
  return Math.floor(total + 1e-9);
}

export const paceMinimum = (pace: RoadPace, n: number) => Math.max(1, Math.floor(paceRate(pace, Math.max(1, n)) + 1e-9));
export const paceTarget = (pace: RoadPace, n: number) => Math.max(1, Math.round(paceRate(pace, Math.max(1, n))));

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export type PaceKind = "on" | "ahead" | "behind";
export type PaceStatus = {
  pace: RoadPace;
  studyDay: number;
  kind: PaceKind;
  days: number;
  minimum: number;
  target: number;
  doneToday: number;
  reached: boolean;
  finishOn: string;
};

export function qualifyingDays(pace: RoadPace, finished: ReadonlyMap<number, string>, first: string | null): Set<string> {
  const perDay = new Map<string, number>();
  for (const date of finished.values()) if (date) perDay.set(date, (perDay.get(date) ?? 0) + 1);
  const out = new Set<string>();
  for (const [date, count] of perDay) if (first && count >= paceMinimum(pace, dayNumber(date) - dayNumber(first) + 1)) out.add(date);
  return out;
}

export function paceStatus(input: {
  pace: RoadPace;
  startDay: number;
  finished: ReadonlyMap<number, string>;
  first: string | null;
  today: string;
}): PaceStatus {
  const { pace, startDay, finished, first, today } = input;
  const studyDay = first ? dayNumber(today) - dayNumber(first) + 1 : 0;
  const doneToday = [...finished.values()].filter((d) => d === today).length;
  const minimum = paceMinimum(pace, studyDay);
  const reached = doneToday >= minimum;
  const steps = finished.size;
  let equal = 0;
  while (equal < 1000 && paceCumulative(pace, equal + 1) <= steps) equal++;
  const need = Math.max(0, ROAD_TOTAL_DAYS - startDay + 1);
  let end = 1;
  while (end < 1000 && paceCumulative(pace, end) < need) end++;
  const days = studyDay ? equal - (studyDay - (reached ? 0 : 1)) : 0;
  const finishOn = addDays(today, Math.max(0, end - equal - (reached ? 0 : 1)));
  return {
    pace,
    studyDay,
    kind: days > 0 ? "ahead" : days < 0 ? "behind" : "on",
    days,
    minimum,
    target: paceTarget(pace, Math.max(1, studyDay)),
    doneToday,
    reached,
    finishOn,
  };
}
