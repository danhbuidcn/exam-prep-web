// Q20b: the road as a map (F11) over the day curriculum: 36 units, one unit's days drawn at a time.
import { ROAD_TOTAL_DAYS, curriculum, currentDay, dayItemKey, dayOf, paceOf, plainTitle, type CurriculumMilestone, type DayItemKind, type DayTier, type DoneOn, type RoadDayState } from "./days";
import type { PaceStatus, RoadPace } from "./pace";
import { EXAM_MINUTES, EXAM_QUESTIONS } from "./unit-exam";
import { streakOf } from "./progress";

export type MapItem = { key: string; kind: DayItemKind; title: string; minutes: number; required: boolean; done: boolean };
/** `check` = last day of a unit (Kiểm tra chặng), `review` = day 9, `milestone` = a Kiểm tra mốc day; `normal` otherwise. */
export type MapDayKind = "normal" | "review" | "check" | "milestone";
export type MapDay = {
  day: number;
  state: RoadDayState;
  kind: MapDayKind;
  /** Milestone number for `milestone` days. */
  milestone: number | null;
  title: string;
  goal: string;
  items: MapItem[];
  /** Items done (items of skipped and mastered days count as done). */
  done: number;
  /** Every day before the current one has its required items done; the current day never does. */
  reached: boolean;
  /** The day's unit was passed with "Thi vượt chặng" (Q35). */
  mastered: boolean;
};
export type MapUnitState = "skipped" | "past" | "current" | "future";
export type MapUnit = { unit: number; tier: DayTier; topic: string; topicVi: string; focusVi: string; firstDay: number; lastDay: number; state: MapUnitState; done: number; total: number; mastered: boolean };
export type RoadMapData = {
  current: number;
  total: number;
  startDay: number;
  finished: boolean;
  streak: number;
  /** Pace, target of the day and standing against the plan (Q35). */
  pace: PaceStatus;
  /** Size of "Thi vượt chặng". */
  exam: { questions: number; minutes: number };
  /** Unit whose days are in `days`. */
  unit: number;
  currentUnit: number;
  units: MapUnit[];
  milestones: CurriculumMilestone[];
  days: MapDay[];
};

function unitState(unit: { firstDay: number; lastDay: number }, current: number, startDay: number): MapUnitState {
  if (unit.lastDay < startDay) return "skipped";
  if (unit.lastDay < current) return "past";
  return unit.firstDay <= current ? "current" : "future";
}

export function roadMap(input: { startDay: number; doneOn: DoneOn; today: string; pace: RoadPace; mastered: ReadonlySet<number>; unit: number | null }): RoadMapData {
  const { startDay, doneOn, today, mastered } = input;
  const current = currentDay(startDay, doneOn);
  const { status: pace, streakDays } = paceOf({ pace: input.pace, startDay, doneOn, today });
  const currentUnit = (dayOf(Math.min(current, ROAD_TOTAL_DAYS)) ?? curriculum.days[curriculum.days.length - 1]).unit;
  const unit = Math.max(1, Math.min(curriculum.units.length, Math.trunc(input.unit ?? currentUnit)));
  const units: MapUnit[] = curriculum.units.map((u) => {
    const base = { unit: u.unit, tier: u.tier, topic: u.topic, topicVi: u.topic_vi, focusVi: u.focus_vi, firstDay: u.first_day, lastDay: u.last_day };
    const state = unitState(base, current, startDay);
    const total = u.last_day - u.first_day + 1;
    return { ...base, state, total, done: state === "past" ? total : state === "current" ? Math.max(0, current - u.first_day) : 0, mastered: mastered.has(u.unit) };
  });
  const picked = curriculum.units[unit - 1];
  const days: MapDay[] = [];
  for (let day = picked.first_day; day <= picked.last_day; day++) {
    const spec = dayOf(day)!;
    const state: RoadDayState = day < startDay ? "skipped" : day < current ? "done" : day === current ? "current" : "locked";
    const milestone = spec.items.find((i) => i.kind === "milestone_check");
    const items = spec.items.map((item, i) => {
      const key = dayItemKey(day, i);
      return { key, kind: item.kind, title: item.title_vi, minutes: item.minutes, required: item.required, done: state === "skipped" || doneOn.has(key) };
    });
    days.push({
      day, state, milestone: milestone ? Number(String(milestone.ref).split(":")[1]) : null,
      kind: milestone ? "milestone" : spec.step === 10 ? "check" : spec.step === 9 ? "review" : "normal",
      title: plainTitle(spec.title_vi), goal: spec.goal_vi, items, done: items.filter((i) => i.done).length,
      reached: state !== "current" && state !== "locked", mastered: mastered.has(spec.unit),
    });
  }
  return { current, total: ROAD_TOTAL_DAYS, startDay, finished: current > ROAD_TOTAL_DAYS, streak: streakOf(streakDays, today), pace, exam: { questions: EXAM_QUESTIONS, minutes: EXAM_MINUTES }, unit, currentUnit, units, milestones: curriculum.milestones, days };
}
