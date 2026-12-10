import { describe, expect, it } from "vitest";
import { blankWord, contextSentence, findForm, parsePassage, shuffleOptions, wordForms, type WordEntry } from "./word-entry";

describe("wordForms / findForm", () => {
  it("builds regular forms by part of speech", () => {
    expect(wordForms("pollute", "verb")).toEqual(expect.arrayContaining(["pollute", "pollutes", "polluted", "polluting"]));
    expect(wordForms("tax", "noun")).toEqual(expect.arrayContaining(["taxes"]));
    expect(wordForms("happy", "adjective")).toEqual(expect.arrayContaining(["happier"]));
    expect(wordForms("go", "verb", ["went", "gone"])).toEqual(expect.arrayContaining(["went", "gone"]));
  });
  it("finds whole words only, any case", () => {
    expect(findForm("Factories pollute the river.", ["pollute"])?.text).toBe("pollute");
    expect(findForm("It is a pollutant.", ["pollute"])).toBeNull();
    expect(findForm("Polluted water", ["polluted"])?.text).toBe("Polluted");
  });
  it("blanks the form that occurs", () => {
    expect(blankWord("They polluted the air.", wordForms("pollute", "verb"))).toBe("They _____ the air.");
    expect(blankWord("Nothing here.", ["pollute"])).toBeNull();
  });
});

describe("parsePassage", () => {
  it("splits marks with and without a lemma", () => {
    expect(parsePassage("A [[pendulum]] and [[depends|depend]] on it.")).toEqual([
      { text: "A " },
      { text: "pendulum", lemma: "pendulum" },
      { text: " and " },
      { text: "depends", lemma: "depend" },
      { text: " on it." },
    ]);
  });
  it("keeps text without marks", () => {
    expect(parsePassage("plain")).toEqual([{ text: "plain" }]);
  });
});

describe("shuffleOptions", () => {
  it("keeps the right answer pointing at the same text and is stable", () => {
    const options = ["a", "b", "c"];
    for (let seed = 1; seed < 30; seed++) {
      const r = shuffleOptions(options, 1, seed);
      expect(r.options[r.answer]).toBe("b");
      expect([...r.options].sort()).toEqual(["a", "b", "c"]);
      expect(shuffleOptions(options, 1, seed)).toEqual(r);
    }
  });
});

describe("contextSentence", () => {
  const entry = {
    senses: [
      {
        definition_en: "x",
        meaning_vi: "y",
        pattern: null,
        register: null,
        examples: [
          { en: "No match here.", vi: "" },
          { en: "Smoke polluted the sky.", vi: "Khói" },
        ],
      },
    ],
  } satisfies WordEntry;
  it("picks an example that contains the word", () => {
    expect(contextSentence(entry, wordForms("pollute", "verb"))?.en).toBe("Smoke polluted the sky.");
    expect(contextSentence(entry, ["zzz"])).toBeNull();
    expect(contextSentence(null, ["x"])).toBeNull();
  });
});
