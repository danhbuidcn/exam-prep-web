import { describe, expect, it } from "vitest";
import { parseWordFile, parseWordList } from "./word-list";

describe("parseWordFile", () => {
  it("reads an Anki export (tab, # comments, HTML)", () => {
    const anki = "#separator:tab\n#html:true\nresilient\t<b>kiên cường</b>\n\nthrive\tphát triển mạnh\n";
    expect(parseWordFile(anki)).toEqual([
      { text: "resilient", meaning: "kiên cường" },
      { text: "thrive", meaning: "phát triển mạnh" },
    ]);
  });

  it("reads a Quizlet export (comma) and a word with no meaning", () => {
    expect(parseWordFile('benefit,"lợi ích, ích lợi"\nclimate,khí hậu')).toEqual([
      { text: "benefit", meaning: "lợi ích, ích lợi" },
      { text: "climate", meaning: "khí hậu" },
    ]);
    expect(parseWordFile("solo")).toEqual([{ text: "solo", meaning: null }]);
  });

  it("500 rows pass, 501 rows fail", () => {
    const rows = (n: number) => Array.from({ length: n }, (_, i) => `w${i}\tm${i}`).join("\n");
    expect(parseWordFile(rows(500))).toHaveLength(500);
    expect(() => parseWordFile(rows(501))).toThrow(expect.objectContaining({ code: "import_too_large" }));
  });
});

describe("parseWordList", () => {
  it('"word" or "word - meaning" per line', () => {
    expect(parseWordList("thrive - phát triển mạnh\nresilient\n")).toEqual([
      { text: "thrive", meaning: "phát triển mạnh" },
      { text: "resilient", meaning: null },
    ]);
  });
});
