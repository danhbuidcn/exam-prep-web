import { describe, expect, it } from "vitest";
import { samplesIn, countSamples, countWords, getSample, listSamples, sampleWordCount } from "./search";
import { foldText } from "@exam-prep/shared";

describe("sample content", () => {
  it("has unique slugs and 6 phrases, 4 criteria and a FAQ on each sample", () => {
    expect(new Set(samplesIn().map((s) => s.slug)).size).toBe(samplesIn().length);
    for (const s of samplesIn()) {
      expect(s.phrases).toHaveLength(6);
      expect(s.analysis).toHaveLength(4);
      expect(new Set(s.analysis.map((a) => a.criterion)).size).toBe(4);
      expect(s.faq.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("each analysis quote appears in the sample text", () => {
    for (const s of samplesIn()) {
      const text = s.kind === "writing" ? s.paragraphs.join(" ") : s.items.map((i) => i.answer).join(" ");
      for (const a of s.analysis) expect(text, `${s.slug}: ${a.quote}`).toContain(a.quote);
    }
  });

  it("writing samples meet the task length and Task 1 has a chart", () => {
    const [t2, a1, g1] = ["t2", "a1", "g1"].map((type) => listSamples("writing", { type: type as "t2" })[0]);
    expect(sampleWordCount(t2)).toBeGreaterThanOrEqual(250);
    expect(sampleWordCount(a1)).toBeGreaterThanOrEqual(150);
    expect(sampleWordCount(g1)).toBeGreaterThanOrEqual(150);
    expect(a1.chart?.series.length).toBeGreaterThan(0);
    expect(t2.chart).toBeUndefined();
  });

  it("speaking sets have the right number of questions", () => {
    expect(listSamples("speaking", { part: 1 })[0].items).toHaveLength(5);
    const p2 = listSamples("speaking", { part: 2 })[0];
    expect(p2.items).toHaveLength(1);
    expect(countWords(p2.items[0].answer)).toBeGreaterThanOrEqual(200);
    expect(listSamples("speaking", { part: 3 })[0].items.length).toBeGreaterThanOrEqual(4);
  });
});

describe("search", () => {
  it("counts per skill", () => {
    expect(countSamples("writing") + countSamples("speaking")).toBe(samplesIn().length);
  });
  it("matches title and keywords, ignoring accents and case", () => {
    expect(listSamples("writing", { q: "REMOTE" })).toHaveLength(1);
    expect(listSamples("writing", { q: "khieu nai" })).toHaveLength(1);
    expect(listSamples("speaking", { q: "que huong" })).toHaveLength(1);
  });
  it("returns nothing when nothing matches and respects the skill", () => {
    expect(listSamples("writing", { q: "zzz" })).toEqual([]);
    expect(listSamples("speaking", { q: "remote" })).toEqual([]);
  });
  it("finds by slug and folds đ", () => {
    expect(getSample("part-2-describe-a-book")?.kind).toBe("speaking");
    expect(getSample("nope")).toBeUndefined();
    expect(foldText("Đề")).toBe("de");
  });
});
