import { describe, expect, it } from "vitest";
import { splitTranscript, timeSentences } from "./user-audio";

describe("splitTranscript", () => {
  it("splits on lines and on . ? ! followed by more text, and drops blanks", () => {
    expect(splitTranscript("Hello there. How are you?  Fine!\n\nSee you")).toEqual(["Hello there.", "How are you?", "Fine!", "See you"]);
  });
  it("keeps decimals and abbreviations without a space after the dot", () => {
    expect(splitTranscript("It costs 3.5 dollars.")).toEqual(["It costs 3.5 dollars."]);
  });
  it("is empty for blank text", () => {
    expect(splitTranscript(" \n ")).toEqual([]);
  });
});

describe("timeSentences", () => {
  it("covers the whole audio without gaps, longer sentences get more time", () => {
    const t = timeSentences(["One two.", "Three four five six."], 9);
    expect(t[0]).toEqual({ text: "One two.", start: 0, end: 3 });
    expect(t[1]).toEqual({ text: "Three four five six.", start: 3, end: 9 });
  });
  it("ends the last sentence exactly at the duration", () => {
    const t = timeSentences(["a b c", "d e f", "g h i"], 10);
    expect(t.at(-1)!.end).toBe(10);
    expect(t[1].start).toBe(t[0].end);
  });
});
