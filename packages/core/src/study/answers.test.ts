import { describe, expect, it } from "vitest";
import { checkTypedWord, dictationWords, dictationXp, gradeDictation, gradeGrammarAnswer } from "./answers";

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
});
