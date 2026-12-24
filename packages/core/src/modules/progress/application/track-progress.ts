import { BADGES, newlyEarned } from "../domain/badges";
import { buildNotifications, RECENT_DONE, type NotificationsView, type StepLeft } from "../domain/notifications";
import { progressSummaryOf, type LearnerSettings, type ProgressSummary } from "../domain/progress-summary";
import type { RewardStore, XpLedger } from "../domain/progress-repository";
import { localDay } from "../domain/streak";
import { XP, XpAlreadyAwarded, levelFromXp, type XpKind } from "../domain/xp";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const GOAL_WINDOW = 50 * HOUR;
const RECENT_WINDOW = 14 * DAY;
const GOAL_EVENTS_LIMIT = 1000;
const NOTIFICATIONS_LIMIT = 30;

export type ProgressPorts = {
  ledger: XpLedger;
  rewards: RewardStore;
  userId: string;
  now: () => Date;
};

export type NotificationSources = {
  learner: () => Promise<LearnerSettings>;
  dueCards: () => Promise<number>;
  stepLeft: () => Promise<StepLeft>;
};

export async function awardXp(
  ports: ProgressPorts,
  kind: XpKind,
  ref?: string,
  amount: number = XP[kind],
): Promise<{ total: number; level: number; newBadges: string[] }> {
  const awarded = await ports.ledger.award(ports.userId, kind, amount, ref ?? null);
  const total = Number(awarded.total);
  const { level } = levelFromXp(total);
  const newBadges = newlyEarned(
    { streak: awarded.streak, level, cards: 0, tests: awarded.fullTests, bandReached: false },
    awarded.ownedBadges,
  );
  if (newBadges.length > 0) {
    await ports.rewards.grantBadges(ports.userId, newBadges);
    await ports.rewards.notify(
      ports.userId,
      newBadges.map((code) => ({ kind: "badge", title: "New badge", body: BADGES[code].title })),
    );
  }
  return { total, level, newBadges };
}

export async function awardXpOnce(ports: ProgressPorts, kind: XpKind, ref: string, amount?: number): Promise<boolean> {
  if (await ports.ledger.hasEvent(ports.userId, kind, ref)) return false;
  try {
    await awardXp(ports, kind, ref, amount);
    return true;
  } catch (error) {
    if (error instanceof XpAlreadyAwarded) return false;
    throw error;
  }
}

export async function getProgressSummary(ports: ProgressPorts, learner: Promise<LearnerSettings>): Promise<ProgressSummary> {
  const now = ports.now();
  const [xp, streak, settings, events] = await Promise.all([
    ports.ledger.total(ports.userId),
    ports.ledger.streak(ports.userId),
    learner,
    ports.ledger.eventsSince(new Date(now.getTime() - GOAL_WINDOW), GOAL_EVENTS_LIMIT),
  ]);
  return progressSummaryOf({ xp, streak, events, learner: settings, now });
}

const stepLeftOrNull = (sources: NotificationSources) => sources.stepLeft().catch(() => null);

export async function readNotifications(ports: ProgressPorts, sources: NotificationSources): Promise<NotificationsView> {
  const now = ports.now();
  const learner = sources.learner();
  const [{ timezone }, progress, due, stepLeft, events, stored] = await Promise.all([
    learner,
    getProgressSummary(ports, learner),
    sources.dueCards(),
    stepLeftOrNull(sources),
    ports.ledger.eventsSince(new Date(now.getTime() - RECENT_WINDOW), RECENT_DONE),
    ports.rewards.latestNotifications(NOTIFICATIONS_LIMIT),
  ]);
  return buildNotifications({
    today: localDay(now, timezone),
    timezone,
    stepLeft,
    due,
    streak: progress.streak,
    metToday: progress.goal.met,
    events,
    stored,
  });
}

export const markNotificationsRead = (ports: ProgressPorts, id?: string) => ports.rewards.markAllRead(ports.userId, ports.now(), id);
