import { describe, expect, it } from "vitest";
import { LEGAL } from "./legal";

describe("legal text", () => {
  it("has 14 terms sections and 13 privacy sections", () => {
    expect(LEGAL.terms.sections).toHaveLength(14);
    expect(LEGAL.privacy.sections).toHaveLength(13);
  });
});
