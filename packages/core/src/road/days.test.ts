import { describe, expect, it } from "vitest";
import { roadMap } from "./day-map";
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

describe("road map", () => {
  const map = (over: Partial<Parameters<typeof roadMap>[0]> = {}) => roadMap({ startDay: 1, doneOn: new Map(), today: "2026-12-01", doneDays: new Set(), unit: null, ...over });
  it("draws only the current unit: 36 units listed, one unit's days", () => {
    const m = map();
    expect(m).toMatchObject({ current: 1, unit: 1, currentUnit: 1, finished: false, total: 364 });
    expect(m.units).toHaveLength(36);
    expect(m.days.map((d) => d.day)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(m.days.map((d) => d.state)).toEqual(["current", ...Array(9).fill("locked")]);
    expect(m.days[8].kind).toBe("review");
    expect(m.days[9].kind).toBe("check");
    expect(m.units[0]).toMatchObject({ state: "current", done: 0, total: 10 });
    expect(m.units[1].state).toBe("future");
  });
  it("follows the current day across units and marks done days", () => {
    const doneOn = new Map<string, string>();
    for (let d = 1; d <= 36; d++) finishRequired(d, "2026-11-01", doneOn);
    const m = map({ doneOn, doneDays: daysOf(doneOn) });
    expect(m.current).toBe(37);
    expect(m.unit).toBe(4);
    expect(m.days[5].state).toBe("done");
    expect(m.days[6].state).toBe("current");
    expect(m.days.slice(0, 6).every((d) => d.done === d.items.length && d.reached)).toBe(true);
    expect(m.units.slice(0, 3).map((u) => u.state)).toEqual(["past", "past", "past"]);
    expect(m.units[3]).toMatchObject({ state: "current", done: 6, total: 10 });
  });
  it("counts the current day's items and its required ones", () => {
    const doneOn = finishRequired(1, "2026-12-01");
    const m = map({ doneOn, doneDays: daysOf(doneOn) });
    expect(m.current).toBe(1);
    expect(m.days[0].reached).toBe(true);
    expect(m.days[0].done).toBe(m.days[0].items.filter((i) => i.required).length);
  });
  it("picks another unit, clamps it, and marks days before the start day skipped", () => {
    expect(map({ unit: 14 }).days.at(-1)).toMatchObject({ day: 141, kind: "milestone", milestone: 1 });
    expect(map({ unit: 99 }).unit).toBe(36);
    expect(map({ unit: 0 }).unit).toBe(1);
    const m = map({ startDay: 41 });
    expect(m.current).toBe(41);
    expect(m.units[0].state).toBe("skipped");
    expect(map({ startDay: 41, unit: 1 }).days.every((d) => d.state === "skipped")).toBe(true);
  });
  it("finishes the road", () => {
    const doneOn = new Map<string, string>();
    for (let d = 1; d <= ROAD_TOTAL_DAYS; d++) finishRequired(d, "2026-01-01", doneOn);
    const m = map({ doneOn, doneDays: daysOf(doneOn) });
    expect(m).toMatchObject({ finished: true, current: 365, unit: 36 });
  });
});
