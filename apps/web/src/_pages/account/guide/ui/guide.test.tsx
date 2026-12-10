import { fireEvent, render, screen } from "@testing-library/react";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ILLUSTRATED_SECTIONS, guideSections, highlightParts, searchGuide } from "../model/guide-articles";
import { faqGroups } from "../model/guide-faq";
import { GuideHome } from "./guide-home";
import { Helpful } from "./helpful-vote";
import { ArticleBody } from "./guide-parts";

describe("guide content", () => {
  it("has the same articles, links and questions in vi and en", () => {
    const vi = guideSections("vi"),
      en = guideSections("en");
    expect(vi).toHaveLength(16);
    expect(vi.map((s) => s.id)).toEqual(en.map((s) => s.id));
    expect(vi.map((s) => s.links.map((l) => l.href))).toEqual(en.map((s) => s.links.map((l) => l.href)));
    expect(vi.map((s) => [!!s.note, !!s.important])).toEqual(en.map((s) => [!!s.note, !!s.important]));
    expect(faqGroups("vi").map((g) => [g.id, g.items.length])).toEqual(faqGroups("en").map((g) => [g.id, g.items.length]));
  });
  it("has at least 30 questions in the 6 groups", () => {
    const groups = faqGroups("vi");
    expect(groups.map((g) => g.id)).toEqual(["account", "learning", "ai", "audio", "issues", "privacy"]);
    expect(groups.flatMap((g) => g.items).length).toBeGreaterThanOrEqual(30);
  });
  it("finds articles and questions without accents", () => {
    const hits = searchGuide("vi", "mat khau");
    expect(hits.sections.map((s) => s.id)).toContain("account");
    expect(hits.questions.some((q) => q.q.includes("mật khẩu"))).toBe(true);
    expect(searchGuide("vi", "zzzz")).toEqual({ sections: [], questions: [] });
  });
  it("marks the matching words with accents ignored", () => {
    expect(highlightParts("Quên mật khẩu rồi", "mat khau")).toEqual([
      { text: "Quên ", match: false },
      { text: "mật khẩu", match: true },
      { text: " rồi", match: false },
    ]);
    expect(highlightParts("abc", "")).toEqual([{ text: "abc", match: false }]);
  });
  it("ships both screenshots (light and dark, 150 KB at most) of every illustrated article", () => {
    const dir = path.join(__dirname, "../../../../../public/guide");
    for (const id of ILLUSTRATED_SECTIONS) {
      for (const theme of ["light", "dark"]) {
        const file = path.join(dir, `${id}-${theme}.webp`);
        expect(existsSync(file), file).toBe(true);
        expect(statSync(file).size, file).toBeLessThanOrEqual(150 * 1024);
      }
    }
  });
});

describe("GuideHome", () => {
  it("lists the topics, then filters as you type and says so when nothing matches", () => {
    render(<GuideHome locale="vi" />);
    expect(screen.getByRole("heading", { name: "Bắt đầu nhanh" })).toBeTruthy();
    const box = screen.getByRole("searchbox");
    fireEvent.change(box, { target: { value: "zzzz" } });
    expect(screen.getByRole("status").textContent).toContain("Không tìm thấy");
    fireEvent.change(box, { target: { value: "mat khau" } });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("heading", { name: "Trong các bài" })).toBeTruthy();
    expect(document.querySelectorAll("mark").length).toBeGreaterThan(0);
  });
});

describe("article", () => {
  it("shows steps, callouts and the buttons to open the screen", () => {
    const section = guideSections("en").find((s) => s.id === "tutor")!;
    render(<ArticleBody section={section} locale="en" />);
    expect(screen.getByRole("heading", { name: "Steps" })).toBeTruthy();
    expect(document.querySelector('[data-callout="important"]')?.textContent).toContain("can be wrong");
    expect(screen.getByText("Open AI Tutor").closest("a")?.getAttribute("href")).toBe("/ielts/tutor");
  });
});

describe("Helpful", () => {
  it("keeps the answer on this device", () => {
    localStorage.clear();
    const { unmount } = render(<Helpful slug="today" locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: /Có/ }));
    expect(screen.getByRole("status").textContent).toContain("Cảm ơn");
    expect(localStorage.getItem("guide-helpful:today")).toBe("yes");
    unmount();
    render(<Helpful slug="today" locale="vi" />);
    expect(screen.getByRole("status")).toBeTruthy();
  });
});
