import { DayTier, DoneOn, ROAD_TOTAL_DAYS, currentDay, curriculum, dayOf, requiredDone } from "./keys";
import { plainTitle } from "./today";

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
