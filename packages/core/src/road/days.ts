// Q11: the 0 -> 7.0 road by day. Pure functions over content/road/curriculum.json and the set of finished item keys.
import curriculumJson from "../../../../content/road/curriculum.json";
import { paceStatus, qualifyingDays, type PaceStatus, type RoadPace } from "./pace";
import { streakOf } from "./progress";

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
const KEY = /^d(\d{1,3})i([1-9])$/;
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

export type DayItemView = {
  key: string;
  kind: DayItemKind;
  ref: string | string[];
  title: string;
  minutes: number;
  required: boolean;
  done: boolean;
  /** Where "Bắt đầu" goes; filled by the service. */
  href: string | null;
};
export type DayDot = "done" | "now" | "later" | "skipped";
export type TodayPlan = {
  /** `ROAD_TOTAL_DAYS + 1` when the road is finished (no items then). */
  day: number;
  total: number;
  finished: boolean;
  tier: DayTier | null;
  unit: number | null;
  title: string | null;
  goal: string | null;
  items: DayItemView[];
  minutes: number;
  /** Index of the first item not done, -1 when all are. */
  next: number;
  /** Steps finished today reach the pace minimum: "Đã đạt hôm nay". */
  reached: boolean;
  /** Pace, target of the day and standing against the plan (Q35). */
  pace: PaceStatus;
  allDone: boolean;
  /** `check` for check days, `review` for days made only of review. */
  tag: "check" | "review" | null;
  startDay: number;
  streak: number;
  /** The 7 days of the week the current day sits in (day 1–7, 8–14, …). */
  week: { day: number; dot: DayDot }[];
};

const CHECKS = new Set<DayItemKind>(["weekly_check", "foundation_check", "milestone_check", "grammar_check"]);
const REVIEWS = new Set<DayItemKind>(["vocab_review", "mistake_log"]);
export const plainTitle = (title: string) => title.replace(/^Ngày \d+ · /, "");

export function dotOf(day: number, current: number, startDay: number, reached: boolean): DayDot {
  if (day < startDay) return "skipped";
  if (day < current) return "done";
  if (day === current) return reached ? "done" : "now";
  return "later";
}

/** Local day each day of the road was finished on (the day its last item was done), for days whose required items are done. */
export function finishedDays(doneOn: DoneOn, startDay: number): Map<number, string> {
  const out = new Map<number, string>();
  for (let day = Math.max(1, startDay); day <= ROAD_TOTAL_DAYS; day++) {
    const spec = dayOf(day)!;
    if (!requiredDone(spec, doneOn)) continue;
    const dates = spec.items.map((_, i) => doneOn.get(dayItemKey(day, i))).filter((d): d is string => d != null);
    out.set(day, dates.sort().at(-1) ?? "");
  }
  return out;
}

/** First local day with any finished work: study day 1. */
export const firstWorkDay = (doneOn: DoneOn): string | null => [...doneOn.values()].sort()[0] ?? null;

/** Pace, standing against the plan and the days that keep the streak (finished at least the pace minimum of steps), all from one pass over the progress. */
export function paceOf(input: { pace: RoadPace; startDay: number; doneOn: DoneOn; today: string }) {
  const finished = finishedDays(input.doneOn, input.startDay);
  const first = firstWorkDay(input.doneOn);
  return { status: paceStatus({ pace: input.pace, startDay: input.startDay, finished, first, today: input.today }), streakDays: qualifyingDays(input.pace, finished, first) };
}

export function todayPlan(input: { startDay: number; doneOn: DoneOn; today: string; pace: RoadPace }): TodayPlan {
  const { startDay, doneOn, today } = input;
  const day = currentDay(startDay, doneOn);
  const { status: pace, streakDays } = paceOf({ pace: input.pace, startDay, doneOn, today });
  const streak = streakOf(streakDays, today);
  const spec = dayOf(day);
  const base = Math.floor((Math.min(day, ROAD_TOTAL_DAYS) - 1) / 7) * 7 + 1;
  const reached = spec ? pace.reached : true;
  const week = Array.from({ length: 7 }, (_, i) => base + i)
    .filter((d) => d <= ROAD_TOTAL_DAYS)
    .map((d) => ({ day: d, dot: dotOf(d, day, startDay, reached) }));
  if (!spec) return { day, total: ROAD_TOTAL_DAYS, finished: true, tier: null, unit: null, title: null, goal: null, items: [], minutes: 0, next: -1, reached: true, allDone: true, tag: null, startDay, streak, week, pace };
  const items: DayItemView[] = spec.items.map((item, i) => ({
    key: dayItemKey(day, i), kind: item.kind, ref: item.ref, title: item.title_vi, minutes: item.minutes, required: item.required, done: doneOn.has(dayItemKey(day, i)), href: null,
  }));
  const kinds = spec.items.map((i) => i.kind);
  return {
    day, total: ROAD_TOTAL_DAYS, finished: false, tier: spec.tier, unit: spec.unit, title: plainTitle(spec.title_vi), goal: spec.goal_vi, items,
    minutes: items.reduce((sum, i) => sum + i.minutes, 0),
    next: items.findIndex((i) => !i.done),
    reached,
    allDone: items.every((i) => i.done),
    pace,
    tag: kinds.some((k) => CHECKS.has(k)) ? "check" : kinds.every((k) => REVIEWS.has(k)) ? "review" : null,
    startDay, streak, week,
  };
}

/** The one "today" the whole app shows (Today, Overview, top bar, notifications): the unfinished work of the current step. */
export type TodayTasks = { step: number; done: number; total: number; left: number; minutesLeft: number; next: { title: string; href: string | null } | null };

export function todayTasks(plan: Pick<TodayPlan, "day" | "items">): TodayTasks {
  const left = plan.items.filter((item) => !item.done);
  const next = left[0] ?? null;
  return {
    step: plan.day,
    done: plan.items.length - left.length,
    total: plan.items.length,
    left: left.length,
    minutesLeft: left.reduce((sum, item) => sum + item.minutes, 0),
    next: next && { title: next.title, href: next.href },
  };
}

export type RoadDayState = "done" | "current" | "locked" | "skipped";
export type RoadWeek = {
  week: number;
  tier: DayTier;
  unit: number;
  topic: string;
  topicVi: string;
  /** Days finished (or reached, for the current day) out of the days the learner does in this week. */
  done: number;
  total: number;
  current: boolean;
  days: { day: number; title: string; state: RoadDayState }[];
};
export type RoadDays = { current: number; total: number; startDay: number; tier: DayTier | null; unit: number | null; weeks: RoadWeek[] };

/** The 52 weeks with the state of each day; weeks wholly before the start day are left out (the screen says they were skipped). */
export function roadDays(input: { startDay: number; doneOn: DoneOn }): RoadDays {
  const { startDay, doneOn } = input;
  const current = currentDay(startDay, doneOn);
  const spec = dayOf(current);
  const weeks: RoadWeek[] = [];
  for (let week = 1; week <= Math.ceil(ROAD_TOTAL_DAYS / 7); week++) {
    const first = (week - 1) * 7 + 1;
    const last = Math.min(ROAD_TOTAL_DAYS, first + 6);
    if (last < startDay) continue;
    const days = [];
    for (let day = Math.max(first, startDay); day <= last; day++) {
      const s = dayOf(day)!;
      days.push({ day, title: plainTitle(s.title_vi), state: (day < current ? "done" : day === current ? "current" : "locked") as RoadDayState });
    }
    const head = dayOf(days[0].day)!;
    const unit = curriculum.units[head.unit - 1];
    const done = days.filter((d) => d.state === "done" || (d.state === "current" && requiredDone(dayOf(d.day)!, doneOn))).length;
    weeks.push({ week, tier: head.tier, unit: head.unit, topic: unit.topic, topicVi: unit.topic_vi, done, total: days.length, current: current >= first && current <= last, days });
  }
  return { current, total: ROAD_TOTAL_DAYS, startDay, tier: spec?.tier ?? null, unit: spec?.unit ?? null, weeks };
}
