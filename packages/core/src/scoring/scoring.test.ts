import { describe, expect, it } from "vitest";
import {
  bandForRawScore,
  cefrForBand,
  describeBand,
  gradeQuestion,
  overallBand,
  roundBand,
  speakingBand,
  writingBand,
  xpForAttempt,
} from "./index";

describe("roundBand", () => {
  it("rounds half-up to the nearest 0.5", () => {
    expect(roundBand(6.25)).toBe(6.5);
    expect(roundBand(6.125)).toBe(6);
    expect(roundBand(6.875)).toBe(7);
    expect(roundBand(6.74)).toBe(6.5);
  });
});

describe("bandForRawScore", () => {
  it("Listening", () => {
    expect(bandForRawScore("listening", null, 40)).toEqual({ band: 9, isFloor: false });
    expect(bandForRawScore("listening", null, 30).band).toBe(7);
    expect(bandForRawScore("listening", null, 23).band).toBe(6);
    expect(bandForRawScore("listening", null, 10).band).toBe(4);
    expect(bandForRawScore("listening", null, 9)).toEqual({ band: 3.5, isFloor: true });
    expect(bandForRawScore("listening", null, 0)).toEqual({ band: 3.5, isFloor: true });
  });
  it("Reading Academic", () => {
    expect(bandForRawScore("reading", "academic", 30).band).toBe(7);
    expect(bandForRawScore("reading", "academic", 8).band).toBe(3.5);
    expect(bandForRawScore("reading", "academic", 7)).toEqual({ band: 3, isFloor: true });
  });
  it("Reading General is stricter than Academic", () => {
    expect(bandForRawScore("reading", "general", 30).band).toBe(6);
    expect(bandForRawScore("reading", "general", 40).band).toBe(9);
    expect(bandForRawScore("reading", "general", 39).band).toBe(8.5);
    expect(bandForRawScore("reading", "general", 11)).toEqual({ band: 3, isFloor: true });
  });
  it("rejects scores outside 0–40", () => {
    expect(() => bandForRawScore("listening", null, -1)).toThrow();
    expect(() => bandForRawScore("listening", null, 41)).toThrow();
    expect(() => bandForRawScore("listening", null, 12.5)).toThrow();
  });
  it("Reading needs a module", () => {
    expect(() => bandForRawScore("reading", null, 20)).toThrow();
  });
});

describe("overall, writing and speaking bands", () => {
  it("overall = rounded mean of 4 skills", () => {
    expect(overallBand({ listening: 6.5, reading: 6.5, writing: 5.5, speaking: 6.5 })).toBe(6.5);
  });
  it("overall is null when a skill is missing", () => {
    expect(overallBand({ listening: 6.5, reading: 6.5, writing: 5.5 })).toBeNull();
  });
  it("writing = (T1 + 2*T2) / 3 rounded", () => {
    expect(writingBand(6, 7)).toBe(6.5);
  });
  it("speaking = rounded mean of 4 criteria", () => {
    expect(speakingBand([6, 6, 7, 7])).toBe(6.5);
    expect(() => speakingBand([6, 6, 7])).toThrow();
  });
});

describe("CEFR and description", () => {
  it("maps band to CEFR", () => {
    expect(cefrForBand(9)).toBe("C2");
    expect(cefrForBand(8.5)).toBe("C2");
    expect(cefrForBand(7)).toBe("C1");
    expect(cefrForBand(8)).toBe("C1");
    expect(cefrForBand(6.5)).toBe("B2");
    expect(cefrForBand(5.5)).toBe("B2");
    expect(cefrForBand(5)).toBe("B1");
    expect(cefrForBand(4)).toBe("B1");
    expect(cefrForBand(3.5)).toBe("A2");
    expect(cefrForBand(3)).toBe("A2");
    expect(cefrForBand(2.5)).toBe("A1");
  });
  it("describes by band rounded down", () => {
    expect(describeBand(7)).toBe("good");
    expect(describeBand(4.5)).toBe("limited");
    expect(describeBand(9)).toBe("expert");
    expect(describeBand(6.5)).toBe("competent");
    expect(describeBand(2)).toBe("intermittent");
    expect(describeBand(1)).toBe("intermittent");
  });
});

describe("gradeQuestion", () => {
  const fill = { answers: [["three", "3"]], wordLimit: 2 };
  it("ignores case, extra spaces and edge punctuation", () => {
    expect(gradeQuestion({ answers: [["three", "3"]] }, " Three ")).toBe(1);
    expect(gradeQuestion({ answers: [["colour", "color"]] }, "Color.")).toBe(1);
    expect(gradeQuestion({ answers: [["post office"]] }, "post   office")).toBe(1);
  });
  it("accepts any listed spelling", () => {
    expect(gradeQuestion({ answers: [["three", "3"]] }, "3")).toBe(1);
  });
  it("over the word limit is wrong; a number counts as one word", () => {
    expect(gradeQuestion({ ...fill, answers: [["red car"]], wordLimit: 1 }, "red car")).toBe(0);
    expect(gradeQuestion({ answers: [["25 dollars"]], wordLimit: 2 }, "25 dollars")).toBe(1);
    expect(gradeQuestion({ answers: [["25"]], wordLimit: 1 }, "25")).toBe(1);
  });
  it("blank is wrong", () => {
    expect(gradeQuestion(fill, "")).toBe(0);
    expect(gradeQuestion(fill, "   ")).toBe(0);
    expect(gradeQuestion(fill, undefined)).toBe(0);
  });
  it("choose-2 gives one point per correct letter, any order", () => {
    const q = { answers: [["B"], ["D"]], selectCount: 2 };
    expect(gradeQuestion(q, ["D", "B"])).toBe(2);
    expect(gradeQuestion(q, ["B", "A"])).toBe(1);
    expect(gradeQuestion(q, ["A", "C"])).toBe(0);
    expect(gradeQuestion(q, [])).toBe(0);
    expect(gradeQuestion(q, ["B", "B"])).toBe(1);
  });
});

describe("xpForAttempt", () => {
  it("matches the F4 table", () => {
    expect(xpForAttempt("listening", "drill")).toBe(10);
    expect(xpForAttempt("reading", "drill")).toBe(15);
    expect(xpForAttempt("listening", "full")).toBe(40);
    expect(xpForAttempt("reading", "full")).toBe(55);
  });
});
