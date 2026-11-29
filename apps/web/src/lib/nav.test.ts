import { describe, expect, it } from "vitest";
import { groupTabsFor, isMenuItemActive, isProgram, menuFor, navFor, toProgram } from "./nav";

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

describe("menuFor", () => {
  it("ielts menu has 8 items, toeic 7", () => {
    expect(menuFor("ielts")).toHaveLength(8);
    expect(menuFor("toeic")).toHaveLength(7);
  });
  it("the road (Lộ trình) is the first item of the ielts menu", () => {
    expect(menuFor("ielts")[0].key).toBe("plan");
  });
  it.each(["ielts", "toeic"] as const)("%s: every tab route is a page of the program and keys are unique", (p) => {
    const pages = new Set(navFor(p).map((i) => i.href));
    const items = menuFor(p);
    for (const item of items) for (const tab of item.tabs) expect(pages.has(tab.href)).toBe(true);
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
  });
  it("every page except the tutor is reachable from a menu item", () => {
    for (const p of ["ielts", "toeic"] as const) {
      const reachable = new Set(menuFor(p).flatMap((i) => [i.href, ...i.tabs.map((x) => x.href), ...i.alsoActive]));
      const missing = navFor(p).map((i) => i.href).filter((h) => !reachable.has(h));
      expect(missing).toEqual([`/${p}/tutor`]);
    }
  });
  it("keeps the menu item active on a grouped page and its sub-pages", () => {
    const feedback = menuFor("ielts").find((i) => i.key === "feedback")!;
    expect(isMenuItemActive(feedback, "/ielts/error-log")).toBe(true);
    expect(isMenuItemActive(feedback, "/ielts/error-log/x")).toBe(true);
    expect(isMenuItemActive(feedback, "/ielts/vocab")).toBe(false);
    const mock = menuFor("ielts").find((i) => i.key === "mock-tests")!;
    expect(isMenuItemActive(mock, "/ielts/reading/abc")).toBe(true);
  });
});

describe("groupTabsFor", () => {
  it("shows the strip on a tab page only", () => {
    expect(groupTabsFor("ielts", "/ielts/stats")?.tabs.map((x) => x.key)).toEqual(["dashboard", "stats"]);
    expect(groupTabsFor("ielts", "/ielts/stats/week")).toBeNull();
    expect(groupTabsFor("ielts", "/ielts/vocab")).toBeNull();
    expect(groupTabsFor("toeic", "/toeic/speaking")?.tabs).toHaveLength(2);
  });
});


describe("programs", () => {
  it("only IELTS is offered; TOEIC is hidden until its pages exist", () => {
    expect(isProgram("ielts")).toBe(true);
    expect(isProgram("toeic")).toBe(false);
    expect(toProgram("toeic")).toBe("ielts");
  });
});
