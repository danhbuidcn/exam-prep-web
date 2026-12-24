import type { Profile } from "@exam-prep/shared";
import type { UserContext } from "../../platform/user-context";
import { readProfile } from "../account";
import { readTodayTasks } from "../learning-road";
import * as progress from "./application/track-progress";
import type { XpKind } from "./domain/xp";
import { countDueCards, supabaseRewardStore } from "./infrastructure/supabase-reward-store";
import { supabaseXpLedger } from "./infrastructure/supabase-xp-ledger";

export { dailyGoalXp, goalShare, type DailyGoal } from "./domain/daily-goal";
export type { NotificationItem, NotificationKind, NotificationsView } from "./domain/notifications";
export type { ProgressSummary } from "./domain/progress-summary";
export { dayNumber, localDay } from "./domain/streak";
export { XP, levelFromXp, testXpRef, type XpKind } from "./domain/xp";

const portsOf = (ctx: UserContext): progress.ProgressPorts => ({
  ledger: supabaseXpLedger(ctx.db),
  rewards: supabaseRewardStore(ctx.db),
  userId: ctx.userId,
  now: () => new Date(),
});

export const awardXp = (ctx: UserContext, kind: XpKind, ref?: string, amount?: number) => progress.awardXp(portsOf(ctx), kind, ref, amount);
export const awardXpOnce = (ctx: UserContext, kind: XpKind, ref: string, amount?: number) =>
  progress.awardXpOnce(portsOf(ctx), kind, ref, amount);
export const getProgressSummary = (ctx: UserContext, known?: Profile | Promise<Profile>) =>
  progress.getProgressSummary(portsOf(ctx), Promise.resolve(known ?? readProfile(ctx)));
export const readNotifications = (ctx: UserContext) =>
  progress.readNotifications(portsOf(ctx), {
    learner: () => readProfile(ctx),
    dueCards: () => countDueCards(ctx.db, new Date()),
    stepLeft: async () => {
      const tasks = await readTodayTasks(ctx);
      return { count: tasks.left, minutes: tasks.minutesLeft, step: tasks.step };
    },
  });
export const markNotificationsRead = (ctx: UserContext, id?: string) => progress.markNotificationsRead(portsOf(ctx), id);
