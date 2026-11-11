import { describe, expect, it } from "vitest";
import { levelsFor, nearestLevel, nextLevel, placementOverall, skillBand, testletBand } from "./adaptive";
import { predictBands, roundOverall, tierOf } from "./band";
import { completedTasks, emptyActivity, type OpenTask } from "./completion";
import { addDays, mondayOf, weekdayOf, weekIndexOf } from "./dates";
import { examSundays, generateWeek, restDays, type WeekInput } from "./generate-week";
import { masteryOf } from "./mastery";
import { milestonesFor } from "./milestones";
import { pickPart, weakestType, type PartCandidate } from "./pick-content";
import { AVAILABLE_KINDS } from "./week-template";

describe("dates", () => {
  it("finds the Monday and weekday of a day", () => {
    expect(mondayOf("2026-11-11")).toBe("2026-11-09");
    expect(mondayOf("2026-11-15")).toBe("2026-11-09");
    expect(weekdayOf("2026-11-15")).toBe(6);
    expect(weekIndexOf("2026-11-09", "2026-11-16")).toBe(2);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("adaptive placement check", () => {
  it("starts at medium, goes up at 70% and down at 40%", () => {
    expect(levelsFor([])).toEqual(["medium"]);
    expect(nextLevel("medium", 0.7)).toBe("hard");
    expect(nextLevel("medium", 0.4)).toBe("easy");
    expect(nextLevel("medium", 0.5)).toBe("medium");
    expect(nextLevel("hard", 0.9)).toBe("hard");
    expect(levelsFor([5 / 6, 0.5])).toEqual(["medium", "hard", "hard"]);
  });

  it("matches the spec example: medium 83% → hard 50% → hard 33% gives 6.5", () => {
    const bands = [testletBand("medium", 5 / 6), testletBand("hard", 0.5), testletBand("hard", 1 / 3)];
    expect(bands[0]).toBeCloseTo(5.67, 2);
    expect(skillBand(bands)).toBe(6.5);
  });

  it("R 6.5 + L 5.0 gives overall 6.0", () => {
    expect(placementOverall(6.5, 5.0)).toBe(6.0);
    expect(placementOverall(null, 5.0)).toBe(5.0);
  });

  it("falls back to the nearest level the pool has", () => {
    expect(nearestLevel("hard", ["easy", "medium"])).toBe("medium");
    expect(nearestLevel("medium", ["easy", "hard"])).toBe("easy");
    expect(nearestLevel("medium", [])).toBeNull();
  });
});

describe("predicted band", () => {
  const none = { r: [], l: [], w: [], s: [] };
  it("is 3.0 without data and says estimated", () => {
    const bands = predictBands({ graded: none, diagnostic: {}, profileBand: null });
    expect(bands.overall).toBe(3.0);
    expect(bands.estimated).toBe(true);
    expect(bands.r.source).toBe("default");
  });

  it("uses the mean of the last 5 graded works before the placement check", () => {
    const bands = predictBands({ graded: { ...none, r: [7, 6, 6, 6, 6, 1] }, diagnostic: { r: 4, l: 5.5 }, profileBand: 4 });
    expect(bands.r).toEqual({ band: 6, source: "graded" });
    expect(bands.l).toEqual({ band: 5.5, source: "diagnostic" });
    expect(bands.w).toEqual({ band: 4, source: "profile" });
  });

  it("rounds the overall the IELTS way", () => {
    expect(roundOverall(5.75)).toBe(6);
    expect(roundOverall(5.25)).toBe(5.5);
    expect(roundOverall(5.125)).toBe(5);
  });

  it("maps bands to tiers", () => {
    expect(tierOf(3.0)).toBe("pre");
    expect(tierOf(3.5)).toBe("foundation");
    expect(tierOf(4.5)).toBe("format");
    expect(tierOf(6.0)).toBe("precision");
  });
});

describe("milestones", () => {
  const ends = (input: Parameters<typeof milestonesFor>[0]) => milestonesFor(input).map((m) => m.endWeek);
  it("ends at weeks 17/39/52/65 without an exam date", () => {
    expect(ends({ targetOverall: 7, weeksToExam: null, extensions: [0, 0, 0, 0] })).toEqual([17, 39, 52, 65]);
    expect(milestonesFor({ targetOverall: 7, weeksToExam: null, extensions: [0, 0, 0, 0] }).map((m) => m.target)).toEqual([5, 6, 6.5, 7]);
  });

  it("pushes every later milestone when milestone 1 is extended", () => {
    expect(ends({ targetOverall: 7, weeksToExam: null, extensions: [4, 0, 0, 0] })).toEqual([21, 43, 56, 69]);
  });

  it("splits the weeks to the exam 4:5:3:3", () => {
    expect(ends({ targetOverall: 7, weeksToExam: 30, extensions: [0, 0, 0, 0] })).toEqual([8, 18, 24, 30]);
    expect(ends({ targetOverall: 7, weeksToExam: 2, extensions: [0, 0, 0, 0] })).toEqual([1, 2, 3, 4]);
  });

  it("merges milestones above a lower target", () => {
    const list = milestonesFor({ targetOverall: 5.5, weeksToExam: null, extensions: [0, 0, 0, 0] });
    expect(list.map((m) => [m.target, m.startWeek, m.endWeek])).toEqual([[5, 1, 17], [5.5, 18, 65]]);
  });

  it("puts mock exams on milestone Sundays and the 2 Sundays before the exam", () => {
    expect(examSundays("2026-11-09", [1], "2026-11-25")).toEqual(["2026-11-15", "2026-11-22"]);
  });
});

describe("generateWeek", () => {
  const base: WeekInput = {
    weekStart: "2026-11-09",
    tier: "foundation",
    minutesPerDay: 120,
    daysPerWeek: 7,
    focusSkill: "l",
    nearSkill: "r",
    isExtension: false,
    examDays: [],
    available: AVAILABLE_KINDS,
  };
  const required = (tasks: ReturnType<typeof generateWeek>, day: string) =>
    tasks.filter((t) => t.day === day && !t.optional).reduce((sum, t) => sum + t.minutes, 0);

  it("fills 96–120 required minutes Monday to Saturday at 120 minutes a day", () => {
    for (const tier of ["pre", "foundation", "format", "precision"] as const) {
      const tasks = generateWeek({ ...base, tier });
      for (let i = 0; i < 6; i++) {
        const minutes = required(tasks, addDays(base.weekStart, i));
        expect(minutes, `${tier} day ${i}`).toBeGreaterThanOrEqual(96);
        expect(minutes, `${tier} day ${i}`).toBeLessThanOrEqual(120);
      }
    }
  });

  it("moves what does not fit in 60 minutes to optional", () => {
    const tasks = generateWeek({ ...base, minutesPerDay: 60 });
    expect(required(tasks, "2026-11-09")).toBeLessThanOrEqual(60);
    expect(tasks.some((t) => t.day === "2026-11-09" && t.optional)).toBe(true);
  });

  it("rests on Saturday then Thursday at 5 days a week", () => {
    expect(restDays(5)).toEqual([5, 3]);
    const tasks = generateWeek({ ...base, daysPerWeek: 5 });
    expect(tasks.some((t) => t.day === "2026-11-14")).toBe(false);
    expect(tasks.some((t) => t.day === "2026-11-12")).toBe(false);
    expect(tasks.some((t) => t.day === "2026-11-15")).toBe(true);
  });

  it("always has tasks, replacing the ones with no screen", () => {
    const tasks = generateWeek({ ...base, tier: "precision" });
    for (const day of [0, 1, 2, 4, 5, 6].map((i) => addDays(base.weekStart, i))) expect(tasks.some((t) => t.day === day)).toBe(true);
    expect(tasks.every((t) => AVAILABLE_KINDS.includes(t.kind))).toBe(true);
  });

  it("moves 2 tasks of the near skill to the focus skill (3 in an extension week)", () => {
    const count = (input: WeekInput) => generateWeek(input).filter((t) => t.kind === "reading").length;
    const none = count({ ...base, nearSkill: null });
    expect(count(base)).toBe(none - 2);
    expect(count({ ...base, isExtension: true })).toBe(none - 3);
  });

  it("splits the Sunday check into reading and listening, or a full exam on milestone Sundays", () => {
    const sunday = generateWeek(base).filter((t) => t.day === "2026-11-15");
    expect(sunday.filter((t) => t.kind === "weekly_check").map((t) => [t.skill, t.minutes])).toEqual([["r", 20], ["l", 40]]);
    const exam = generateWeek({ ...base, examDays: ["2026-11-15"] }).filter((t) => t.day === "2026-11-15");
    expect(exam.some((t) => t.kind === "milestone_check" && !t.optional)).toBe(true);
  });
});

describe("mastery", () => {
  it("starts W 5.0 at round band 5.5 and masters Opinion after 2 graded 5.5", () => {
    const empty = masteryOf("wt2", 5.0, 7, []);
    expect(empty.band).toBe(5.5);
    expect(empty.current).toBe("opinion");
    expect(empty.types.every((t) => t.passes === 0)).toBe(true);
    const graded = [5.5, 6].map((band, i) => ({ group: "wt2" as const, taskType: "opinion", band, gradedAt: `2026-11-0${i + 1}` }));
    const state = masteryOf("wt2", 5.0, 7, graded);
    expect(state.types[0].status).toBe("done");
    expect(state.current).toBe("discussion");
  });

  it("says the target is reached when the round band passes it", () => {
    expect(masteryOf("sp2", 7, 7, []).reachedTarget).toBe(true);
  });
});

describe("pick content", () => {
  it("prefers the type with the lowest share correct (≥ 5 questions)", () => {
    const stats = [
      { type: "tfng", skill: "reading" as const, questions: 10, correct: 4, seconds: 0 },
      { type: "mcq", skill: "reading" as const, questions: 10, correct: 8, seconds: 0 },
      { type: "matching", skill: "reading" as const, questions: 3, correct: 0, seconds: 0 },
    ];
    expect(weakestType(stats, [])).toBe("tfng");
    expect(weakestType([stats[2]], [])).toBe("matching");
    expect(weakestType([], ["mcq", "tfng"])).toBe("mcq");
  });

  it("skips parts done in the last 30 days and prefers the weak type", () => {
    const parts: PartCandidate[] = [
      { testId: "a", title: "A", partNumber: 1, types: { mcq: 5 } },
      { testId: "a", title: "A", partNumber: 2, types: { tfng: 5 } },
      { testId: "b", title: "B", partNumber: 1, types: { tfng: 5 } },
    ];
    const lastDone = new Map([["a:2", "2026-11-01"]]);
    const options = { lastDone, today: "2026-11-11", weakType: "tfng", preferred: [1], exclude: new Set<string>() };
    expect(pickPart(parts, options)?.testId).toBe("b");
    const allRecent = new Map([["a:1", "2026-11-05"], ["a:2", "2026-11-01"], ["b:1", "2026-11-03"]]);
    expect(pickPart(parts, { ...options, lastDone: allRecent })).toMatchObject({ testId: "a", partNumber: 2 });
  });
});

describe("completion", () => {
  const task = (id: string, day: string, kind: OpenTask["kind"], extra: Partial<OpenTask> = {}): OpenTask => ({
    id, day, kind, skill: null, contentRef: null, optional: false, doneDay: null, ...extra,
  });

  it("marks today's task done from today's activity", () => {
    const tasks = [task("1", "2026-11-11", "vocab_review"), task("2", "2026-11-11", "reading", { skill: "r" })];
    const activity = new Map([["2026-11-11", { ...emptyActivity(), vocabSessions: 1 }]]);
    expect(completedTasks(tasks, activity, "2026-11-11")).toEqual([{ id: "1", day: "2026-11-11" }]);
  });

  it("uses what is left today for yesterday's missed task, once", () => {
    const tasks = [task("y", "2026-11-10", "vocab_review"), task("t", "2026-11-11", "vocab_review")];
    const two = new Map([["2026-11-11", { ...emptyActivity(), vocabSessions: 2 }]]);
    expect(completedTasks(tasks, two, "2026-11-11").map((d) => d.id)).toEqual(["t", "y"]);
    const one = new Map([["2026-11-11", { ...emptyActivity(), vocabSessions: 1 }]]);
    const again = completedTasks([{ ...tasks[0] }, { ...tasks[1], doneDay: "2026-11-11" }], one, "2026-11-11");
    expect(again).toEqual([]);
  });
});
