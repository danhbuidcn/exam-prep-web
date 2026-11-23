import { describe, expect, it } from "vitest";
import { dailyGoalOf, dailyGoalXp, goalShare, xpOnDay } from "./daily-goal";

describe("dailyGoalXp", () => {
  it("is minutes ÷ 3, rounded", () => {
    expect(dailyGoalXp(60)).toBe(20);
    expect(dailyGoalXp(120)).toBe(40);
    expect(dailyGoalXp(100)).toBe(33);
    expect(dailyGoalXp(240)).toBe(80);
  });

  it("never drops below 5 XP", () => {
    expect(dailyGoalXp(15)).toBe(5);
    expect(dailyGoalXp(10)).toBe(5);
  });

  it("falls back to 120 minutes without a value", () => {
    expect(dailyGoalXp(null)).toBe(40);
    expect(dailyGoalXp(undefined)).toBe(40);
    expect(dailyGoalXp(0)).toBe(40);
  });
});

describe("xpOnDay", () => {
  const events = [
    { amount: 10, created_at: "2026-11-22T16:30:00Z" }, // 23:30 on the 22nd in Ho Chi Minh City
    { amount: 15, created_at: "2026-11-22T17:30:00Z" }, // 00:30 on the 23rd
    { amount: 25, created_at: "2026-11-23T10:00:00Z" },
  ];

  it("counts only events of the user's local day", () => {
    expect(xpOnDay(events, "2026-11-23", "Asia/Ho_Chi_Minh")).toBe(40);
    expect(xpOnDay(events, "2026-11-22", "Asia/Ho_Chi_Minh")).toBe(10);
  });

  it("follows the time zone, not UTC", () => {
    expect(xpOnDay(events, "2026-11-22", "UTC")).toBe(25);
  });
});

describe("dailyGoalOf", () => {
  it("is met once any item is done today, even below the XP goal", () => {
    const goal = dailyGoalOf({ xpToday: 10, minutesPerDay: 120, streakLastDay: "2026-11-23", today: "2026-11-23" });
    expect(goal).toEqual({ xpToday: 10, goalXp: 40, met: true });
    expect(goalShare(goal)).toBe(1);
  });

  it("is not met when the streak last moved yesterday and no XP today", () => {
    const goal = dailyGoalOf({ xpToday: 0, minutesPerDay: 60, streakLastDay: "2026-11-22", today: "2026-11-23" });
    expect(goal.met).toBe(false);
    expect(goalShare(goal)).toBe(0);
  });

  it("caps the ring share at 1", () => {
    expect(goalShare({ xpToday: 90, goalXp: 20, met: false })).toBe(1);
    expect(goalShare({ xpToday: 5, goalXp: 20, met: false })).toBe(0.25);
  });
});
