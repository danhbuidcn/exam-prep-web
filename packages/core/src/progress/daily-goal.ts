import { localDay } from "./streak";

/** Minutes per day when the profile has none (same default as `ielts_profiles.minutes_per_day`). */
const DEFAULT_MINUTES = 120;
const MIN_GOAL_XP = 5;

/** "Today's goal" in XP: minutes per day ÷ 3, at least 5 (decisions F11, mockup `DAILY_XP_GOAL`). */
export function dailyGoalXp(minutesPerDay: number | null | undefined): number {
  const minutes = minutesPerDay != null && minutesPerDay > 0 ? minutesPerDay : DEFAULT_MINUTES;
  return Math.max(MIN_GOAL_XP, Math.round(minutes / 3));
}

export type DailyGoal = {
  /** XP earned today (user's calendar day). */
  xpToday: number;
  goalXp: number;
  /** Finishing any one item counts as meeting today's goal, whatever the XP. */
  met: boolean;
};

/** Sum of the events that fall on `today` in `timezone`. */
export function xpOnDay(events: { amount: number; created_at: string }[], today: string, timezone: string): number {
  return events.reduce((sum, e) => sum + (localDay(new Date(e.created_at), timezone) === today ? e.amount : 0), 0);
}

export function dailyGoalOf(input: { xpToday: number; minutesPerDay: number | null | undefined; streakLastDay: string | null; today: string }): DailyGoal {
  return {
    xpToday: input.xpToday,
    goalXp: dailyGoalXp(input.minutesPerDay),
    met: input.streakLastDay === input.today || input.xpToday > 0,
  };
}

/** Share of the ring to fill: full once the goal is met, else XP / goal. */
export const goalShare = (goal: DailyGoal) => (goal.met ? 1 : Math.min(1, goal.xpToday / goal.goalXp));
