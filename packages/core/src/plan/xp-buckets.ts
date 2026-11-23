// F10 "XP per day / week / 30 days": bars against today's goal (mockup `xpBuckets`).
import { addDays, mondayOf } from "./dates";

export type XpUnit = "day" | "week" | "month";
export type XpBucket = { from: string; to: string; /** null: the bucket is still in the future. */ xp: number | null };
export type XpSeries = { unit: XpUnit; /** Goal of one bucket: daily goal × days in it. */ goal: number; buckets: XpBucket[] };

type Range = "week" | "month" | "3m" | "6m" | "all";

/** Bucket bounds (inclusive local days), oldest first. */
export function xpBucketBounds(range: Range, today: string): { unit: XpUnit; days: number; bounds: { from: string; to: string }[] } {
  const monday = mondayOf(today);
  if (range === "week") {
    return { unit: "day", days: 1, bounds: Array.from({ length: 7 }, (_, i) => ({ from: addDays(monday, i), to: addDays(monday, i) })) };
  }
  if (range === "month" || range === "3m") {
    const weeks = range === "month" ? 5 : 13;
    return { unit: "week", days: 7, bounds: Array.from({ length: weeks }, (_, i) => { const from = addDays(monday, -7 * (weeks - 1 - i)); return { from, to: addDays(from, 6) }; }) };
  }
  const months = range === "6m" ? 6 : 10;
  return { unit: "month", days: 30, bounds: Array.from({ length: months }, (_, i) => { const back = months - 1 - i; return { from: addDays(today, -30 * back - 29), to: addDays(today, -30 * back) }; }) };
}

/** Sums XP per bucket from per-day totals; buckets that start after today stay null. */
export function xpSeries(range: Range, today: string, dailyGoal: number, xpByDay: ReadonlyMap<string, number>): XpSeries {
  const { unit, days, bounds } = xpBucketBounds(range, today);
  const buckets = bounds.map(({ from, to }) => {
    if (from > today) return { from, to, xp: null };
    let xp = 0;
    for (const [day, amount] of xpByDay) if (day >= from && day <= to) xp += amount;
    return { from, to, xp };
  });
  return { unit, goal: dailyGoal * days, buckets };
}
