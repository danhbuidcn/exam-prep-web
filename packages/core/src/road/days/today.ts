import { paceStatus, qualifyingDays, type PaceStatus, type RoadPace } from "../pace";
import { streakOf } from "../progress";
import { DayItemKind, DayTier, DoneOn, ROAD_TOTAL_DAYS, currentDay, dayItemKey, dayOf, requiredDone } from "./keys";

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

export const CHECKS = new Set<DayItemKind>(["weekly_check", "foundation_check", "milestone_check", "grammar_check"]);
export const REVIEWS = new Set<DayItemKind>(["vocab_review", "mistake_log"]);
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
