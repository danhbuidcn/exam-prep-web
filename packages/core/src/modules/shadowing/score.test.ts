import { describe, expect, it } from "vitest";
import { autoStopSeconds, scoreShadow, shadowLabel } from "./score";

describe("scoreShadow", () => {
  it("scores the sprint example at 83% and marks the missing word", () => {
    const r = scoreShadow("The cat sat on the mat.", "the cat sat on mat");
    expect(r.pct).toBe(83);
    expect(r.words.map((w) => w.mark)).toEqual(["ok", "ok", "ok", "ok", "miss", "ok"]);
    expect(r.words[5].text).toBe("mat.");
  });

  it("treats digits as words", () => {
    expect(scoreShadow("I have five cats.", "I have 5 cats").pct).toBe(100);
    expect(scoreShadow("That comes to 6 dollars.", "that comes to six dollars").pct).toBe(100);
  });

  it("gives 0% for nothing said", () => {
    const r = scoreShadow("Can I pay by card?", "");
    expect(r.pct).toBe(0);
    expect(r.words.every((w) => w.mark === "miss")).toBe(true);
  });

  it("marks a different word as wrong and does not punish extra words", () => {
    const r = scoreShadow("I like green tea", "um I really like red tea");
    expect(r.words.map((w) => w.mark)).toEqual(["ok", "ok", "bad", "ok"]);
    expect(r.pct).toBe(75);
  });

  it("leaves tokens without letters unmarked", () => {
    const r = scoreShadow("Wait — please stop.", "wait please stop");
    expect(r.words.map((w) => w.mark)).toEqual(["ok", null, "ok", "ok"]);
    expect(r.pct).toBe(100);
  });
});

describe("shadowLabel", () => {
  it("splits at 80 and 50", () => {
    expect([80, 79, 50, 49].map(shadowLabel)).toEqual(["good", "fair", "fair", "retry"]);
  });
});

describe("autoStopSeconds", () => {
  it("follows the sprint examples", () => {
    expect(autoStopSeconds(4)).toBe(7);
    expect(autoStopSeconds(25)).toBe(30);
  });
});
