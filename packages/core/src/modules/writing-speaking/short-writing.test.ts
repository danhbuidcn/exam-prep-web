import { describe, expect, it } from "vitest";
import { canSubmitShort, longSentences, shortModeOf, shortUnitFor, SHORT_PROMPTS } from "./domain/short-text";
import { finalizeShort } from "./short-writing-service/index";

describe("F9 short writing rules", () => {
  it("counts only sentences of at least 5 words", () => {
    expect(longSentences("I went home. We cooked a big dinner together. It was fun.")).toBe(1);
    expect(
      canSubmitShort("sentence", "I visited my grandparents last week. We cooked a big dinner together. Then we watched a film at home."),
    ).toBe(true);
    expect(canSubmitShort("sentence", "I visited my grandparents last week. We cooked a big dinner together.")).toBe(false);
  });

  it("a paragraph needs 80 words, longer is still accepted", () => {
    const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");
    expect(canSubmitShort("paragraph", words(79))).toBe(false);
    expect(canSubmitShort("paragraph", words(80))).toBe(true);
    expect(canSubmitShort("paragraph", words(150))).toBe(true);
  });

  it("units 3–7 write sentences, 8–12 a paragraph; every unit has 2 prompts", () => {
    expect([3, 7, 8, 12].map(shortModeOf)).toEqual(["sentence", "sentence", "paragraph", "paragraph"]);
    for (let unit = 3; unit <= 12; unit++) expect(SHORT_PROMPTS[unit].tasks).toHaveLength(2);
    expect(shortUnitFor(9, "paragraph")).toBe(9);
    expect(shortUnitFor(9, "sentence")).toBe(3);
    expect(shortUnitFor(null, "paragraph")).toBe(8);
  });

  it("drops fixes whose wrong words are not in the sentence", () => {
    const out = finalizeShort({
      score: 7.3,
      summary: "ok",
      sentences: [
        {
          text: "I go to school yesterday.",
          fixes: [
            { from: "go", to: "went" },
            { from: "goes", to: "went" },
          ],
          better: "",
          why: "",
        },
        { text: "", fixes: [], better: null, why: "" },
      ],
    });
    expect(out.score).toBe(7.5);
    expect(out.sentences).toHaveLength(1);
    expect(out.sentences[0].fixes).toEqual([{ from: "go", to: "went" }]);
    expect(out.sentences[0].better).toBeNull();
  });
});
