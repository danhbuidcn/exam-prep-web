import { describe, expect, it } from "vitest";
import { LEGAL } from "@/lib/legal";
import { groupLines } from "./legal-page";

describe("legal text", () => {
  it("has 14 terms sections and 13 privacy sections", () => {
    expect(LEGAL.terms.sections).toHaveLength(14);
    expect(LEGAL.privacy.sections).toHaveLength(13);
  });

  it("groups consecutive bullet lines into one list", () => {
    expect(groupLines(["a", "• b", "• c", "d"])).toEqual(["a", ["b", "c"], "d"]);
  });
});
