import { describe, expect, it } from "vitest";
import { ROAD_TOTAL_DAYS, curriculum, currentDay, dayItemKey, parseDayItemKey, roadDays, startDayForBand, todayPlan } from "./days";

const finishRequired = (day: number, on: string, into = new Map<string, string>()) => {
  curriculum.days[day - 1].items.forEach((item, i) => item.required && into.set(dayItemKey(day, i), on));
  return into;
};
const daysOf = (doneOn: Map<string, string>) => new Set(doneOn.values());

describe("keys and start day", () => {
  it("round-trips item keys", () => {
    expect(dayItemKey(37, 0)).toBe("d37i1");
    expect(parseDayItemKey("d37i3")).toEqual({ day: 37, index: 2 });
    expect(parseDayItemKey("u1s1i1")).toBeNull();
  });
  it("maps the self-reported band to the first day of a unit", () => {
    expect(startDayForBand(null)).toBe(1);
    expect(startDayForBand(3.5)).toBe(1);
    expect(startDayForBand(4)).toBe(41);
    expect(startDayForBand(5.5)).toBe(202);
    expect(startDayForBand(7)).toBe(314);
  });
});

describe("today plan", () => {
  it("opens day 1 for a new learner", () => {
    const plan = todayPlan({ startDay: 1, doneOn: new Map(), today: "2026-12-01", doneDays: new Set() });
    expect(plan).toMatchObject({ day: 1, finished: false, reached: false, allDone: false, next: 0, streak: 0 });
    expect(plan.items.length).toBeGreaterThan(0);
    expect(plan.week.map((d) => d.dot)).toEqual(["now", "later", "later", "later", "later", "later", "later"]);
  });

  it("reaches the day after the required items but opens the next day only on a later date", () => {
    const doneOn = finishRequired(1, "2026-12-01");
    const sameDay = todayPlan({ startDay: 1, doneOn, today: "2026-12-01", doneDays: daysOf(doneOn) });
    expect(sameDay.day).toBe(1);
    expect(sameDay.reached).toBe(true);
    expect(sameDay.streak).toBe(1);
    expect(sameDay.week[0].dot).toBe("done");
    const nextDay = todayPlan({ startDay: 1, doneOn, today: "2026-12-02", doneDays: daysOf(doneOn) });
    expect(nextDay.day).toBe(2);
    expect(nextDay.streak).toBe(1);
  });

  it("does not open a day while a required item is missing", () => {
    const day = curriculum.days.find((d) => d.items.length > 1 && d.items.some((i) => i.required))!;
    const doneOn = new Map([[dayItemKey(day.day, day.items.findIndex((i) => !i.required)), "2026-12-01"]]);
    expect(currentDay(day.day, doneOn, "2026-12-09")).toBe(day.day);
  });

  it("starts at the survey day and flags check days", () => {
    const start = startDayForBand(5.5);
    expect(todayPlan({ startDay: start, doneOn: new Map(), today: "2026-12-01", doneDays: new Set() })).toMatchObject({ day: start, startDay: start });
    expect(todayPlan({ startDay: 141, doneOn: new Map(), today: "2026-12-01", doneDays: new Set() }).tag).toBe("check");
  });

  it("finishes after the last day", () => {
    const doneOn = new Map<string, string>();
    for (let d = 1; d <= ROAD_TOTAL_DAYS; d++) finishRequired(d, "2026-12-01", doneOn);
    const plan = todayPlan({ startDay: 1, doneOn, today: "2027-12-01", doneDays: daysOf(doneOn) });
    expect(plan).toMatchObject({ finished: true, day: ROAD_TOTAL_DAYS + 1, items: [] });
  });
});

describe("road days", () => {
  it("lists 52 weeks, skips weeks before the start and marks states", () => {
    const all = roadDays({ startDay: 1, doneOn: new Map(), today: "2026-12-01" });
    expect(all.weeks).toHaveLength(52);
    expect(all.weeks[0].days.map((d) => d.state)).toEqual(["current", "locked", "locked", "locked", "locked", "locked", "locked"]);
    const doneOn = finishRequired(1, "2026-11-30");
    const next = roadDays({ startDay: 1, doneOn, today: "2026-12-01" });
    expect(next.current).toBe(2);
    expect(next.weeks[0]).toMatchObject({ done: 1, current: true });
    const late = roadDays({ startDay: 202, doneOn: new Map(), today: "2026-12-01" });
    expect(late.weeks[0].days[0].day).toBe(202);
    expect(late.weeks.every((w) => w.days.every((d) => d.day >= 202))).toBe(true);
  });
});
