import { describe, expect, it } from "vitest";
import { ROAD_PACES, paceCumulative, paceMinimum, paceRate, paceStatus, paceTarget } from "./pace";

describe("pace schedule", () => {
  it("finishes the 364 days on the day each pace promises", () => {
    expect(paceCumulative(12, 364)).toBe(364);
    expect(paceCumulative(9, 270)).toBeGreaterThanOrEqual(363);
    expect(paceCumulative(6, 180)).toBeGreaterThanOrEqual(363);
    expect(paceCumulative(6, 179)).toBeLessThan(364);
  });
  it("starts at one step a day for everyone and reaches about two steps a day from day 31 in 6 months", () => {
    for (const pace of ROAD_PACES) expect(paceRate(pace, 7)).toBe(1);
    expect(paceCumulative(6, 7)).toBe(7);
    expect(paceRate(6, 31)).toBeCloseTo(2.14, 1);
    expect(paceMinimum(6, 31)).toBe(2);
    expect(paceTarget(6, 31)).toBe(2);
    expect(paceMinimum(6, 15)).toBe(1);
    expect(paceMinimum(9, 60)).toBe(1);
    expect(paceTarget(9, 60)).toBe(1);
    expect(paceRate(12, 200)).toBe(1);
  });
});

describe("pace status", () => {
  const finished = (n: number, on: string) => new Map(Array.from({ length: n }, (_, i) => [i + 1, on] as [number, string]));
  it("is on track when today's step is done on study day n", () => {
    const s = paceStatus({ pace: 12, startDay: 1, finished: finished(3, "2026-12-03"), first: "2026-12-01", today: "2026-12-03" });
    expect(s).toMatchObject({ studyDay: 3, kind: "on", days: 0, reached: true, doneToday: 3 });
  });
  it("is ahead when more steps are done than the plan, and says by how many days", () => {
    const s = paceStatus({ pace: 12, startDay: 1, finished: finished(6, "2026-12-03"), first: "2026-12-03", today: "2026-12-03" });
    expect(s).toMatchObject({ kind: "ahead", days: 5, reached: true });
    expect(s.finishOn).toBe("2027-11-26");
  });
  it("is behind when days passed without steps", () => {
    const s = paceStatus({ pace: 12, startDay: 1, finished: finished(2, "2026-12-01"), first: "2026-12-01", today: "2026-12-06" });
    expect(s).toMatchObject({ studyDay: 6, kind: "behind", days: -3, reached: false, minimum: 1 });
  });
  it("has nothing to compare before the first finished step", () => {
    expect(paceStatus({ pace: 6, startDay: 1, finished: new Map(), first: null, today: "2026-12-03" })).toMatchObject({
      studyDay: 0,
      kind: "on",
      reached: false,
      finishOn: "2027-05-31",
    });
  });
});
