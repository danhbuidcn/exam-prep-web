import { describe, expect, it } from "vitest";
import { wsSummaryOf } from "./stats-service";
import { xpSeries } from "./xp-buckets";

// 2026-11-25 is a Wednesday.
const today = "2026-11-25";
const days = new Map([
  ["2026-11-23", 20],
  ["2026-11-25", 15],
  ["2026-11-10", 40],
  ["2026-07-01", 99],
]);

describe("xpSeries", () => {
  it("week: Monday → Sunday, goal = daily goal, days after today are null", () => {
    const s = xpSeries("week", today, 40, days);
    expect(s.unit).toBe("day");
    expect(s.goal).toBe(40);
    expect(s.buckets.map((b) => b.xp)).toEqual([20, 0, 15, null, null, null, null]);
    expect(s.buckets[0].from).toBe("2026-11-23");
  });

  it("month: 5 weeks ending with this week, goal = 7 × daily goal", () => {
    const s = xpSeries("month", today, 40, days);
    expect(s.unit).toBe("week");
    expect(s.goal).toBe(280);
    expect(s.buckets).toHaveLength(5);
    expect(s.buckets[4]).toEqual({ from: "2026-11-23", to: "2026-11-29", xp: 35 });
    expect(s.buckets[2]).toEqual({ from: "2026-11-09", to: "2026-11-15", xp: 40 });
  });

  it("3 months: 13 weeks", () => {
    expect(xpSeries("3m", today, 20, days).buckets).toHaveLength(13);
  });

  it("6 months and all: 30-day buckets ending today, goal = 30 × daily goal", () => {
    const six = xpSeries("6m", today, 10, days);
    expect(six.unit).toBe("month");
    expect(six.goal).toBe(300);
    expect(six.buckets).toHaveLength(6);
    expect(six.buckets[5]).toMatchObject({ to: today, xp: 75 });
    expect(six.buckets.reduce((sum, b) => sum + (b.xp ?? 0), 0)).toBe(174);
    expect(xpSeries("all", today, 10, days).buckets).toHaveLength(10);
  });
});

describe("wsSummaryOf", () => {
  it("counts graded Writing / Speaking and averages to the nearest half band", () => {
    expect(
      wsSummaryOf([
        { skill: "writing", overall: "5.5" },
        { skill: "writing", overall: 6 },
        { skill: "speaking", overall: null },
      ]),
    ).toEqual({ writing: { count: 2, average: 6 }, speaking: { count: 0, average: null } });
  });
});
