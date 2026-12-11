import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  correctAnswer,
  gradeItem,
  gradeSay,
  groupLetters,
  itemForLearner,
  itemLabel,
  normalizeWords,
  scorePercent,
  type PronItem,
} from "./grade";

const unitsDir = path.resolve(__dirname, "../../../../../../content/pronunciation/units");
const units = readdirSync(unitsDir)
  .filter((f) => /^unit-\d\.json$/.test(f))
  .map((f) => JSON.parse(readFileSync(path.join(unitsDir, f), "utf8")) as { unit: number; steps: { no: number; items: PronItem[] }[] });
const allItems = units.flatMap((u) => u.steps.flatMap((s) => s.items ?? []));

describe("F8 grading", () => {
  it("every item of the unit files grades its own answer right", () => {
    expect(allItems.length).toBeGreaterThan(50);
    for (const item of allItems.filter((i) => i.type !== "say"))
      expect(gradeItem(item, correctAnswer(item)), JSON.stringify(item)).toBe(true);
  });

  it("a wrong option is wrong", () => {
    for (const item of allItems.filter((i) => Array.isArray(i.options) && i.type !== "pair")) {
      const wrong = (item.options as string[]).find((o) => o !== item.answer)!;
      expect(gradeItem(item, wrong)).toBe(false);
    }
  });

  it("group needs exactly the letters of the sound", () => {
    const item: PronItem = {
      type: "group",
      word: "through",
      parts: [
        ["th", "/θ/"],
        ["r", "/r/"],
        ["ough", "/uː/"],
      ],
      target: 2,
      why: ".",
    };
    expect(groupLetters(item)).toEqual([3, 4, 5, 6]);
    expect(gradeItem(item, [6, 5, 4, 3])).toBe(true);
    expect(gradeItem(item, [3, 4])).toBe(false);
    expect(gradeItem(item, [2, 3, 4, 5, 6])).toBe(false);
    expect(gradeItem(item, [3, 3, 4, 5])).toBe(false);
  });

  it("silent accepts any silent letter, stress the stressed syllable", () => {
    const silent: PronItem = { type: "silent", word: "knight", ipa: "/naɪt/", silent: [0, 3, 4], why: "." };
    expect(gradeItem(silent, 3)).toBe(true);
    expect(gradeItem(silent, 1)).toBe(false);
    const stress: PronItem = { type: "stress", word: "record (động từ)", syllables: ["re", "cord"], ipa: "/rɪˈkɔːd/", answer: 1, why: "." };
    expect(gradeItem(stress, 1)).toBe(true);
    expect(gradeItem(stress, 0)).toBe(false);
  });

  it("sort needs every word in its bin", () => {
    const item: PronItem = {
      type: "sort",
      prompt: ".",
      bins: ["s", "z", "ɪz"],
      words: [
        ["cats", "s"],
        ["dogs", "z"],
        ["buses", "ɪz"],
      ],
      why: ".",
    };
    expect(gradeItem(item, ["s", "z", "ɪz"])).toBe(true);
    expect(gradeItem(item, ["z", "z", "ɪz"])).toBe(false);
    expect(gradeItem(item, ["s", "z"])).toBe(false);
  });

  it("typed words ignore case, spaces and accept spellings", () => {
    const item: PronItem = { type: "ipa-word", ipa: "/θɪŋk/", typed: true, answer: "think", accept: ["thinks"], why: "." };
    expect(gradeItem(item, "  Think ")).toBe(true);
    expect(gradeItem(item, "thinks")).toBe(true);
    expect(gradeItem(item, "thing")).toBe(false);
    expect(gradeItem(item, 3)).toBe(false);
  });

  it("a skip is always wrong", () => {
    for (const item of allItems.slice(0, 5)) expect(gradeItem(item, { skip: true })).toBe(false);
  });

  it("say passes when the word is heard, with homophones", () => {
    const item: PronItem = { type: "say", word: "record (danh từ)", ipa: "/ˈrekɔːd/", accept: ["records"], why: "." };
    expect(gradeSay(item, " Record.")).toBe(true);
    expect(gradeSay(item, "I said records")).toBe(true);
    expect(gradeSay(item, "reward")).toBe(false);
    expect(gradeSay({ type: "say", word: "an apple", ipa: "/ən ˈæpl/", why: "." }, "An apple!")).toBe(true);
    expect(normalizeWords("They’re  LATE.")).toBe("they're late");
  });

  it("the learner's copy has no answer", () => {
    for (const item of allItems) {
      const view = itemForLearner(item) as Record<string, unknown>;
      for (const key of ["answer", "why", "silent", "target", "parts", "reveal", "accept", "say_ipa"])
        expect(view[key], `${item.type}.${key}`).toBeUndefined();
      if (item.type === "count" || item.type === "silent" || item.type === "stress") expect(view.ipa).toBeUndefined();
    }
    const group = itemForLearner({
      type: "group",
      word: "ship",
      parts: [
        ["sh", "/ʃ/"],
        ["i", "/ɪ/"],
        ["p", "/p/"],
      ],
      target: 0,
      why: ".",
    });
    expect(group).toEqual({ type: "group", word: "ship", sound: "/ʃ/" });
  });

  it("labels and percent", () => {
    expect(
      itemLabel({ type: "hear-ipa", say: "city", reveal: "city /ˈsɪti/", prompt: ".", options: ["/k/", "/s/"], answer: "/s/", why: "." }),
    ).toBe("city");
    expect(itemLabel({ type: "stress", word: "record (động từ)", syllables: ["re", "cord"], answer: 1, ipa: "/rɪˈkɔːd/", why: "." })).toBe(
      "record",
    );
    expect(
      itemLabel({
        type: "spell",
        say: ".",
        sentence: ["Put it over ", "___", "."],
        options: ["there", "their"],
        answer: "there",
        why: ".",
      }),
    ).toBe("Put it over there.");
    expect(scorePercent(7, 8)).toBe(88);
    expect(scorePercent(6, 8)).toBe(75);
    expect(scorePercent(0, 0)).toBe(100);
  });
});
