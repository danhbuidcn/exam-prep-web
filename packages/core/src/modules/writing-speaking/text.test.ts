import { describe, expect, it } from "vitest";
import { speechMetrics, speedZone, type TimedWord } from "./metrics";
import { cefrFromBand, countWords, criteriaBand, roundHalfBand, splitSentences, writingTestBand } from "./text";

describe("countWords", () => {
  it("counts like the DoD", () => {
    expect(countWords("It's a well-known fact.")).toBe(4);
    expect(countWords("25% rose.")).toBe(2);
    expect(countWords("")).toBe(0);
    expect(countWords("  — \n ")).toBe(0);
  });
});

describe("bands", () => {
  it("rounds to half bands, .25 and .75 up", () => {
    expect(roundHalfBand(7.25)).toBe(7.5);
    expect(roundHalfBand(7.75)).toBe(8);
    expect(roundHalfBand(7.1)).toBe(7);
    expect(roundHalfBand(6.6)).toBe(6.5);
  });
  it("whole Writing test: (T1 + 2 × T2) / 3", () => {
    expect(writingTestBand(6, 7)).toBe(6.5);
  });
  it("overall comes from the 4 criteria, not from the model", () => {
    expect(criteriaBand([6, 6, 6, 6])).toBe(6);
    expect(criteriaBand([7, 7, 7.5, 7.5])).toBe(7.5);
  });
  it("CEFR", () => {
    expect(cefrFromBand(6.5)).toBe("B2");
    expect(cefrFromBand(7.5)).toBe("C1");
  });
});

describe("splitSentences", () => {
  it("splits after end punctuation", () => {
    expect(splitSentences("I agree. It is 25% better!  Why? Yes.")).toEqual(["I agree.", "It is 25% better!", "Why?", "Yes."]);
  });
});

describe("speechMetrics", () => {
  const timed = (n: number, total: number): TimedWord[] =>
    Array.from({ length: n }, (_, i) => ({ w: `word${i}`, start: (i * total) / n, end: ((i + 1) * total) / n, p: 0.9 }));

  it("10 words in 5 seconds → 120 words per minute", () => {
    expect(speechMetrics(timed(10, 5)).wpm).toBe(120);
  });
  it("a 0.7 s gap is a pause, 0.5 s is not", () => {
    const words: TimedWord[] = [
      { w: "I", start: 0, end: 0.3 },
      { w: "think", start: 1.0, end: 1.3 },
      { w: "so", start: 1.8, end: 2.0 },
    ];
    expect(speechMetrics(words).pauses).toBe(1);
  });
  it("counts fillers and linkers, averages confidence", () => {
    const words = "uh I like it because it is quiet however um it is far"
      .split(" ")
      .map((w, i) => ({ w, start: i * 0.4, end: i * 0.4 + 0.3, p: i % 2 ? 0.8 : 0.6 }));
    const m = speechMetrics(words);
    expect(m.fillers).toEqual({ uh: 1, um: 1 });
    expect(m.linkers).toMatchObject({ because: 1, however: 1 });
    expect(m.wordCount).toBe(11);
    expect(m.confidence).toBe(0.69);
  });
  it("speed zones", () => {
    expect([speedZone(110), speedZone(130), speedZone(160)]).toEqual(["slow", "ideal", "fast"]);
  });
});
