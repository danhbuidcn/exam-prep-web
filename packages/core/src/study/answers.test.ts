import { describe, expect, it } from "vitest";
import { checkTypedWord, dictationPieces, dictationWords, dictationXp, gradeDictation, gradeGrammarAnswer } from "./answers";

describe("gradeGrammarAnswer", () => {
  it('"Do not" equals "don\'t"; case and final full stop ignored', () => {
    expect(gradeGrammarAnswer("I don't like coffee", ["I do not like coffee."])).toBe("correct");
    expect(gradeGrammarAnswer("i DO NOT like coffee.", ["I don't like coffee"])).toBe("correct");
    expect(gradeGrammarAnswer("She doesn’t work here", ["She does not work here."])).toBe("correct");
  });

  it("one wrong character in one word is a spelling slip", () => {
    expect(gradeGrammarAnswer("She has lived here sinse 2010", ["She has lived here since 2010."])).toBe("typo");
  });

  it("grammar mistakes and two wrong words are wrong", () => {
    expect(gradeGrammarAnswer("She have lived here since 2010", ["She has lived here since 2010."])).toBe("wrong");
    expect(gradeGrammarAnswer("Sha has lived hare since 2010", ["She has lived here since 2010."])).toBe("wrong");
    expect(gradeGrammarAnswer("", ["x"])).toBe("wrong");
  });
});

describe("checkTypedWord", () => {
  it("ignores case and accepts variants", () => {
    expect(checkTypedWord("Benefits", "benefit", ["benefits"])).toBe(true);
    expect(checkTypedWord("benefet", "benefit")).toBe(false);
  });
});

describe("dictation", () => {
  it('"Ten" equals "10"; punctuation and case ignored', () => {
    const expected = dictationWords("I have 10 books.");
    expect(expected).toEqual(["I", "have", "10", "books"]);
    expect(gradeDictation(["i", "Have", "Ten", "books."], expected)).toEqual([true, true, true, true]);
    expect(gradeDictation(["I", "had", "", "books"], expected)).toEqual([true, false, false, true]);
  });

  it("XP: 1 hint and all correct = 9; 7 hints = 0", () => {
    expect(dictationXp(8, 8, 1)).toBe(9);
    expect(dictationXp(8, 8, 7)).toBe(0);
    expect(dictationXp(4, 8, 0)).toBe(5);
  });

  it("pieces hide the box words and keep punctuation, aligned with dictationWords", () => {
    const text = '"Well — it\'s 10 o\'clock," she said.';
    const words = dictationWords(text);
    const pieces = dictationPieces(text, (i) => i !== 0);
    expect(pieces.filter((p) => p.word >= 0).map((p) => p.word)).toEqual(words.map((_, i) => i));
    expect(pieces[0]).toEqual({ lead: '"', trail: "", word: 0, length: 4, shown: "Well" });
    expect(pieces[1]).toEqual({ lead: "—", trail: "", word: -1, length: 0, shown: null });
    expect(pieces[2]).toEqual({ lead: "", trail: "", word: 1, length: 4, shown: null });
    expect(pieces[4]).toEqual({ lead: "", trail: ',"', word: 3, length: 7, shown: null });
    expect(JSON.stringify(pieces)).not.toMatch(/clock|said/);
  });
});
