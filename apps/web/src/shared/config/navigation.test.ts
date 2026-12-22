import { describe, expect, it } from "vitest";
import { groupTabsFor, isMenuItemActive, isProgram, menuFor, navFor, practiceFor, toProgram } from "./navigation";

describe("navFor", () => {
  it("ielts has 18 items starting with dashboard", () => {
    const items = navFor("ielts");
    expect(items).toHaveLength(18);
    expect(items[0].key).toBe("dashboard");
    expect(items.map((i) => i.key)).toContain("dictation");
    expect(items.map((i) => i.key)).toContain("irregular-verbs");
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
  it("has 5 tabs for ielts (Today, Daily, Road, Practice, Me) and 4 for toeic", () => {
    expect(menuFor("ielts").map((i) => i.key)).toEqual(["today", "topics", "plan", "practice", "me"]);
    expect(menuFor("toeic").map((i) => i.key)).toEqual(["today", "plan", "practice", "me"]);
    expect(menuFor("ielts").map((i) => i.href)).toEqual([
      "/ielts/plan/today",
      "/ielts/topics",
      "/ielts/plan",
      "/ielts/practice",
      "/ielts/me",
    ]);
  });
  it("lights exactly one tab on every page of a program, except pages outside the app tabs", () => {
    for (const p of ["ielts", "toeic"] as const) {
      const items = menuFor(p);
      for (const page of navFor(p)) {
        const lit = items.filter((i) => isMenuItemActive(i, page.href) || isMenuItemActive(i, `${page.href}/sub`));
        expect(
          lit.map((i) => i.key),
          page.href,
        ).toHaveLength(1);
      }
    }
  });
  it("keeps Today and the Road apart although Today lives under /plan", () => {
    const [today, , road] = menuFor("ielts");
    expect(isMenuItemActive(today, "/ielts/plan/today")).toBe(true);
    expect(isMenuItemActive(road, "/ielts/plan/today")).toBe(false);
    expect(isMenuItemActive(road, "/ielts/plan")).toBe(true);
    expect(isMenuItemActive(road, "/ielts/plan/milestone/2")).toBe(true);
  });
  it("Practice holds the old learning pages and test runs; Me holds overview, account and settings", () => {
    const [, , , practice, me] = menuFor("ielts");
    for (const path of ["/ielts/vocab/word/x", "/ielts/error-log", "/ielts/reading/abc", "/ielts/exam/run/1", "/ielts/pronunciation"])
      expect(isMenuItemActive(practice, path), path).toBe(true);
    for (const path of ["/ielts/dashboard/notifications", "/ielts/stats", "/account", "/settings", "/guide/faq", "/ielts/tutor"])
      expect(isMenuItemActive(me, path), path).toBe(true);
    expect(isMenuItemActive(me, "/ielts/vocab")).toBe(false);
  });
  it("the diagnostic and onboarding lie outside every tab", () => {
    expect(menuFor("ielts").some((i) => isMenuItemActive(i, "/ielts/diagnostic") || isMenuItemActive(i, "/ielts/onboarding/ready"))).toBe(
      false,
    );
  });
});

describe("practiceFor", () => {
  it("lists the learning and practice pages, not the tabs or the tutor", () => {
    const keys = practiceFor("ielts").map((i) => i.key);
    expect(keys).toContain("vocab");
    expect(keys).toContain("pronunciation");
    for (const k of ["dashboard", "plan", "tutor", "stats"]) expect(keys).not.toContain(k);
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
