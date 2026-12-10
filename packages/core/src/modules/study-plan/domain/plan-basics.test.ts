import { describe, expect, it } from "vitest";
import { levelsFor, nearestLevel, nextLevel, placementOverall, skillBand, testletBand } from "./adaptive";
import { predictBands, roundOverall, tierOf } from "./band";
import { addDays, mondayOf, weekdayOf, weekIndexOf } from "./dates";
import { examSundays } from "./generate-week";
import { milestonesFor } from "./milestones";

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
    expect(list.map((m) => [m.target, m.startWeek, m.endWeek])).toEqual([
      [5, 1, 17],
      [5.5, 18, 65],
    ]);
  });

  it("puts mock exams on milestone Sundays and the 2 Sundays before the exam", () => {
    expect(examSundays("2026-11-09", [1], "2026-11-25")).toEqual(["2026-11-15", "2026-11-22"]);
  });
});
