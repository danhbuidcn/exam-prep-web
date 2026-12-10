import { describe, expect, it } from "vitest";
import { roadMap } from "./day-map";
import {
  ROAD_TOTAL_DAYS,
  curriculum,
  currentDay,
  dayItemKey,
  parseDayItemKey,
  roadDays,
  startDayForBand,
  todayPlan,
  todayTasks,
} from "./days/index";

const finishRequired = (day: number, on: string, into = new Map<string, string>()) => {
  curriculum.days[day - 1].items.forEach((item, i) => item.required && into.set(dayItemKey(day, i), on));
  return into;
};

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
    const plan = todayPlan({ startDay: 1, doneOn: new Map(), today: "2026-12-01", pace: 12 });
    expect(plan).toMatchObject({ day: 1, finished: false, reached: false, allDone: false, next: 0, streak: 0 });
    expect(plan.items.length).toBeGreaterThan(0);
    expect(plan.week.map((d) => d.dot)).toEqual(["now", "later", "later", "later", "later", "later", "later"]);
  });

  it("opens the next day at once after the required items (learn ahead) and reaches today's target", () => {
    const doneOn = finishRequired(1, "2026-12-01");
    const sameDay = todayPlan({ startDay: 1, doneOn, today: "2026-12-01", pace: 12 });
    expect(sameDay.day).toBe(2);
    expect(sameDay.reached).toBe(true);
    expect(sameDay.streak).toBe(1);
    expect(sameDay.week[0].dot).toBe("done");
    expect(sameDay.week[1].dot).toBe("done");
    const nextDay = todayPlan({ startDay: 1, doneOn, today: "2026-12-02", pace: 12 });
    expect(nextDay).toMatchObject({ day: 2, reached: false, streak: 1 });
  });

  it("keeps the streak only on days with at least the pace minimum of steps (6 months: 2 steps a day from study day 28)", () => {
    const doneOn = new Map<string, string>();
    const date = (n: number) => new Date(Date.UTC(2026, 11, n)).toISOString().slice(0, 10);
    for (let d = 1; d <= 27; d++) finishRequired(d, date(d), doneOn);
    finishRequired(28, date(28), doneOn);
    expect(todayPlan({ startDay: 1, doneOn, today: date(28), pace: 6 }).streak).toBe(27);
    finishRequired(29, date(28), doneOn);
    expect(todayPlan({ startDay: 1, doneOn, today: date(28), pace: 6 }).streak).toBe(28);
  });

  it("does not open a day while a required item is missing", () => {
    const day = curriculum.days.find((d) => d.items.length > 1 && d.items.some((i) => i.required))!;
    const doneOn = new Map([
      [
        dayItemKey(
          day.day,
          day.items.findIndex((i) => !i.required),
        ),
        "2026-12-01",
      ],
    ]);
    expect(currentDay(day.day, doneOn)).toBe(day.day);
  });

  it("starts at the survey day and flags check days", () => {
    const start = startDayForBand(5.5);
    expect(todayPlan({ startDay: start, doneOn: new Map(), today: "2026-12-01", pace: 12 })).toMatchObject({ day: start, startDay: start });
    expect(todayPlan({ startDay: 141, doneOn: new Map(), today: "2026-12-01", pace: 12 }).tag).toBe("check");
  });

  it("finishes after the last day", () => {
    const doneOn = new Map<string, string>();
    for (let d = 1; d <= ROAD_TOTAL_DAYS; d++) finishRequired(d, "2026-12-01", doneOn);
    const plan = todayPlan({ startDay: 1, doneOn, today: "2027-12-01", pace: 12 });
    expect(plan).toMatchObject({ finished: true, day: ROAD_TOTAL_DAYS + 1, items: [] });
  });
});

describe("road days", () => {
  it("lists 52 weeks, skips weeks before the start and marks states", () => {
    const all = roadDays({ startDay: 1, doneOn: new Map() });
    expect(all.weeks).toHaveLength(52);
    expect(all.weeks[0].days.map((d) => d.state)).toEqual(["current", "locked", "locked", "locked", "locked", "locked", "locked"]);
    const doneOn = finishRequired(1, "2026-11-30");
    const next = roadDays({ startDay: 1, doneOn });
    expect(next.current).toBe(2);
    expect(next.weeks[0]).toMatchObject({ done: 1, current: true });
    const late = roadDays({ startDay: 202, doneOn: new Map() });
    expect(late.weeks[0].days[0].day).toBe(202);
    expect(late.weeks.every((w) => w.days.every((d) => d.day >= 202))).toBe(true);
  });
});

describe("road map", () => {
  const map = (over: Partial<Parameters<typeof roadMap>[0]> = {}) =>
    roadMap({ startDay: 1, doneOn: new Map(), today: "2026-12-01", pace: 12, mastered: new Set(), unit: null, ...over });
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
    const m = map({ doneOn, pace: 12 });
    expect(m.current).toBe(37);
    expect(m.unit).toBe(4);
    expect(m.days[5].state).toBe("done");
    expect(m.days[6].state).toBe("current");
    expect(m.days.slice(0, 6).every((d) => d.done === d.items.filter((i) => i.required).length && d.reached)).toBe(true);
    expect(m.units.slice(0, 3).map((u) => u.state)).toEqual(["past", "past", "past"]);
    expect(m.units[3]).toMatchObject({ state: "current", done: 6, total: 10 });
  });
  it("counts only the items really done, also on days before the current one (optional items stay open)", () => {
    const doneOn = finishRequired(1, "2026-12-01");
    const m = map({ doneOn });
    expect(m.current).toBe(2);
    expect(m.days[0]).toMatchObject({ state: "done", reached: true });
    expect(m.days[0].done).toBe(m.days[0].items.filter((i) => i.required).length);
    expect(m.pace).toMatchObject({ kind: "on", reached: true });
  });
  it("marks a passed unit exam: the unit is mastered and its days count as done", () => {
    const doneOn = new Map<string, string>();
    for (let d = 1; d <= 10; d++) curriculum.days[d - 1].items.forEach((_, i) => doneOn.set(dayItemKey(d, i), "2026-12-01"));
    const m = map({ doneOn, mastered: new Set([1]) });
    expect(m.current).toBe(11);
    expect(m.units[0]).toMatchObject({ mastered: true, state: "past" });
    expect(m.units[1].mastered).toBe(false);
    expect(map({ unit: 1, doneOn, mastered: new Set([1]) }).days.every((d) => d.mastered && d.done === d.items.length)).toBe(true);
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
    const m = map({ doneOn, pace: 12 });
    expect(m).toMatchObject({ finished: true, current: 365, unit: 36 });
  });
});

describe("todayTasks", () => {
  const item = (key: string, minutes: number, done: boolean) => ({
    key,
    kind: "grammar" as const,
    ref: "x",
    title: `t-${key}`,
    minutes,
    required: true,
    done,
    href: `/h/${key}`,
  });
  it("counts what is left of the step and points at the first unfinished item", () => {
    const tasks = todayTasks({ day: 7, items: [item("a", 12, true), item("b", 20, false), item("c", 10, false)] });
    expect(tasks).toEqual({ step: 7, done: 1, total: 3, left: 2, minutesLeft: 30, next: { title: "t-b", href: "/h/b" } });
  });
  it("has no next item once the step is done", () => {
    expect(todayTasks({ day: 7, items: [item("a", 12, true)] })).toMatchObject({ left: 0, minutesLeft: 0, next: null });
  });
});
