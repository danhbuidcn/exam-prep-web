import { dailyGoalOf, xpOnDay, type DailyGoal } from "./daily-goal";
import { dayNumber, localDay, type StreakState } from "./streak";
import type { XpEvent } from "./notifications";
import { levelFromXp } from "./xp";

export type ProgressSummary = { xp: number; level: number; streak: number; goal: DailyGoal };
export type LearnerSettings = { timezone: string; minutes_per_day: number | null };

export function progressSummaryOf(input: {
  xp: number;
  streak: StreakState;
  events: Pick<XpEvent, "amount" | "created_at">[];
  learner: LearnerSettings;
  now: Date;
}): ProgressSummary {
  const today = localDay(input.now, input.learner.timezone);
  const { last_day } = input.streak;
  const alive = last_day !== null && dayNumber(today) - dayNumber(last_day) <= 1;
  const goal = dailyGoalOf({
    xpToday: xpOnDay(input.events, today, input.learner.timezone),
    minutesPerDay: input.learner.minutes_per_day,
    streakLastDay: last_day,
    today,
  });
  return { xp: input.xp, level: levelFromXp(input.xp).level, streak: alive ? input.streak.current : 0, goal };
}
