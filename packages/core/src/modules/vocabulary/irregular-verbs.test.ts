import { describe, expect, it } from "vitest";
import { IRREGULAR_VERBS, matchesForm, patternOf, quizRound, VERB_PATTERNS } from "./irregular-verbs";

describe("irregular verbs data", () => {
  it("has well over 100 verbs, each complete and listed once", () => {
    expect(IRREGULAR_VERBS.length).toBeGreaterThan(120);
    const bases = IRREGULAR_VERBS.map((v) => v.base);
    expect(new Set(bases).size).toBe(bases.length);
    for (const v of IRREGULAR_VERBS) {
      expect(v.base && v.past && v.pp && v.vi, v.base).toBeTruthy();
      expect(VERB_PATTERNS).toContain(v.pattern);
    }
  });
  it("files every verb under the pattern its forms follow", () => {
    expect(IRREGULAR_VERBS.filter((v) => patternOf(v) !== v.pattern).map((v) => v.base)).toEqual([]);
  });
});

describe("matchesForm", () => {
  it("accepts any listed spelling, ignoring case and spaces", () => {
    expect(matchesForm(" Learned ", "learnt/learned")).toBe(true);
    expect(matchesForm("was", "was/were")).toBe(true);
    expect(matchesForm("goed", "went")).toBe(false);
  });
});

describe("quizRound", () => {
  it("picks n different verbs", () => {
    const round = quizRound(IRREGULAR_VERBS, 10, () => 0.5);
    expect(round).toHaveLength(10);
    expect(new Set(round.map((v) => v.base)).size).toBe(10);
  });
});
