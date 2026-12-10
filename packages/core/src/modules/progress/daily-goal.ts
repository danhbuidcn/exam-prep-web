import { localDay } from "./streak";

const DEFAULT_MINUTES = 120;
const MIN_GOAL_XP = 5;

export function dailyGoalXp(minutesPerDay: number | null | undefined): number {
  const minutes = minutesPerDay != null && minutesPerDay > 0 ? minutesPerDay : DEFAULT_MINUTES;
  return Math.max(MIN_GOAL_XP, Math.round(minutes / 3));
}

export type DailyGoal = {
  xpToday: number;
  goalXp: number;
  met: boolean;
};

export function xpOnDay(events: { amount: number; created_at: string }[], today: string, timezone: string): number {
  return events.reduce((sum, e) => sum + (localDay(new Date(e.created_at), timezone) === today ? e.amount : 0), 0);
}

export function dailyGoalOf(input: {
  xpToday: number;
  minutesPerDay: number | null | undefined;
  streakLastDay: string | null;
  today: string;
}): DailyGoal {
  return {
    xpToday: input.xpToday,
    goalXp: dailyGoalXp(input.minutesPerDay),
    met: input.streakLastDay === input.today || input.xpToday > 0,
  };
}

export const goalShare = (goal: DailyGoal) => (goal.met ? 1 : Math.min(1, goal.xpToday / goal.goalXp));
