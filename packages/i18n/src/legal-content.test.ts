import { describe, expect, it } from "vitest";
import { legalContent } from "./legal-content";

describe("legal text", () => {
  it("has 14 terms sections and 13 privacy sections in both languages", () => {
    for (const locale of ["vi", "en"] as const) {
      expect(legalContent(locale).terms.sections).toHaveLength(14);
      expect(legalContent(locale).privacy.sections).toHaveLength(13);
    }
  });

  it("gives every English section as many lines as the Vietnamese one", () => {
    for (const kind of ["terms", "privacy"] as const) {
      const english = legalContent("en")[kind].sections.map((section) => section.lines.length);
      expect(english).toEqual(legalContent("vi")[kind].sections.map((section) => section.lines.length));
    }
  });
});
