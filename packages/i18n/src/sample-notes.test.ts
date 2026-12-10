import { describe, expect, it } from "vitest";
import { sampleNotes } from "./sample-notes";

describe("sample notes", () => {
  it("has the same samples and counts in English and Vietnamese", () => {
    const shape = (locale: "vi" | "en") =>
      Object.entries(sampleNotes(locale)).map(([slug, note]) => ({
        slug,
        analysis: note.analysis.length,
        phrases: note.phrases.length,
        faq: note.faq.length,
        strategies: note.strategies?.length ?? 0,
      }));
    expect(shape("en")).toEqual(shape("vi"));
  });
});
