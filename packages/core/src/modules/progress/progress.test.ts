import { describe, expect, it } from "vitest";
import {
  awardXp,
  awardXpOnce,
  getProgressSummary,
  markNotificationsRead,
  readNotifications,
  type ProgressPorts,
} from "./application/track-progress";
import type { StoredNotification, XpEvent } from "./domain/notifications";
import type { StreakState } from "./domain/streak";
import { XpAlreadyAwarded, testXpRef } from "./domain/xp";

const NOW = new Date("2026-12-10T05:00:00Z");
const learner = { timezone: "Asia/Ho_Chi_Minh", minutes_per_day: 60 };

function memoryPorts(start: { streak?: StreakState; raceOnAward?: boolean } = {}) {
  const events: (XpEvent & { ref: string | null })[] = [];
  const badges: string[] = [];
  const notes: StoredNotification[] = [];
  let streak = start.streak ?? { current: 0, longest: 0, last_day: null };
  const ports: ProgressPorts = {
    userId: "u1",
    now: () => NOW,
    ledger: {
      async award(_, kind, amount, ref) {
        if (start.raceOnAward) throw new XpAlreadyAwarded();
        events.unshift({ kind, amount, ref, created_at: NOW.toISOString() });
        streak = { current: streak.current + 1, longest: streak.current + 1, last_day: "2026-12-10" };
        return { total: events.reduce((sum, e) => sum + e.amount, 0), streak: streak.current, ownedBadges: badges, fullTests: 0 };
      },
      hasEvent: async (_, kind, ref) => events.some((e) => e.kind === kind && e.ref === ref),
      total: async () => events.reduce((sum, e) => sum + e.amount, 0),
      streak: async () => streak,
      eventsSince: async (_, limit) => events.slice(0, limit),
    },
    rewards: {
      grantBadges: async (_, codes) => void badges.push(...codes),
      notify: async (_, added) =>
        void notes.push(...added.map((n, i) => ({ ...n, id: `n${i}`, link: null, read_at: null, created_at: NOW.toISOString() }))),
      latestNotifications: async () => notes,
      markAllRead: async (_, at, id) => notes.filter((n) => !id || n.id === id).forEach((n) => (n.read_at = at.toISOString())),
    },
  };
  return { ports, events, badges, notes };
}

const sources = { learner: async () => learner, dueCards: async () => 3, stepLeft: async () => ({ count: 2, minutes: 15, step: 4 }) };

describe("progress", () => {
  it("awards XP, grants a newly earned badge once and notifies about it", async () => {
    const { ports, badges, notes } = memoryPorts({ streak: { current: 2, longest: 2, last_day: "2026-12-09" } });
    expect((await awardXp(ports, "listening_drill", "a")).newBadges).toEqual(["streak_3"]);
    expect((await awardXp(ports, "listening_drill", "b")).newBadges).toEqual([]);
    expect(badges).toEqual(["streak_3"]);
    expect(notes.map((n) => n.body)).toEqual(["3-day streak"]);
  });

  it("pays an event once per kind and ref, also when a concurrent award wins the race", async () => {
    const { ports, events } = memoryPorts();
    expect(await awardXpOnce(ports, "reading_drill", testXpRef("t", [3, 1]))).toBe(true);
    expect(await awardXpOnce(ports, "reading_drill", testXpRef("t", [1, 3]))).toBe(false);
    expect(events.map((e) => [e.ref, e.amount])).toEqual([["test:t#13", 15]]);
    expect(await awardXpOnce(memoryPorts({ raceOnAward: true }).ports, "reading_drill", "x")).toBe(false);
  });

  it("keeps yesterday's streak, drops an older one, and meets the goal after the first XP today", async () => {
    const kept = memoryPorts({ streak: { current: 4, longest: 4, last_day: "2026-12-09" } });
    expect(await getProgressSummary(kept.ports, Promise.resolve(learner))).toEqual({
      xp: 0,
      level: 1,
      streak: 4,
      goal: { xpToday: 0, goalXp: 20, met: false },
    });
    const dropped = memoryPorts({ streak: { current: 4, longest: 4, last_day: "2026-12-08" } });
    await awardXp(dropped.ports, "dictation_sentence", "s", 2);
    expect(await getProgressSummary(dropped.ports, Promise.resolve(learner))).toMatchObject({ streak: 5, goal: { xpToday: 2, met: true } });
  });

  it("lists reminders before the day's activity and marks stored notes read", async () => {
    const { ports } = memoryPorts({ streak: { current: 2, longest: 2, last_day: "2026-12-09" } });
    await awardXp(ports, "listening_drill", "a");
    const view = await readNotifications(ports, { ...sources, stepLeft: () => Promise.reject(new Error("no plan")) });
    expect(view.items.map((item) => item.kind)).toEqual(["srs_due", "streak", "done", "badge"]);
    await markNotificationsRead(ports);
    expect((await readNotifications(ports, sources)).items.find((item) => item.kind === "badge")?.unread).toBe(false);
  });

  it("marks only the given stored note read", async () => {
    const { ports, notes } = memoryPorts();
    await ports.rewards.notify("u", [
      { kind: "badge", title: "a", body: "a" },
      { kind: "badge", title: "b", body: "b" },
    ] as never);
    await markNotificationsRead(ports, "n1");
    expect(notes.map((n) => n.read_at != null)).toEqual([false, true]);
  });
});
