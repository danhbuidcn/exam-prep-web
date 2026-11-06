import { describe, expect, it } from "vitest";
import { navFor } from "./nav";

describe("navFor", () => {
  it("ielts has 16 items starting with dashboard", () => {
    const items = navFor("ielts");
    expect(items).toHaveLength(16);
    expect(items[0].key).toBe("dashboard");
    expect(items.map((i) => i.key)).toContain("dictation");
  });
  it("toeic has 14 items", () => {
    expect(navFor("toeic")).toHaveLength(14);
  });
  it.each(["ielts", "toeic"] as const)("%s hrefs are prefixed and keys unique", (p) => {
    const items = navFor(p);
    for (const i of items) expect(i.href.startsWith(`/${p}/`)).toBe(true);
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
  });
});
