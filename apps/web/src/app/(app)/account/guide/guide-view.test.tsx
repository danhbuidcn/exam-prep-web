import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { guideSections, sectionMatches } from "@/lib/guide-content";
import { GuideView } from "./guide-view";

describe("guide content", () => {
  it("has the same 9 sections and links in vi and en", () => {
    const vi = guideSections("vi"), en = guideSections("en");
    expect(vi.map((s) => s.id)).toEqual(en.map((s) => s.id));
    expect(vi).toHaveLength(9);
    expect(vi.map((s) => s.links.map((l) => l.href))).toEqual(en.map((s) => s.links.map((l) => l.href)));
  });
  it("finds sections without accents", () => {
    const hits = guideSections("vi").filter((s) => sectionMatches(s, "mat khau"));
    expect(hits.map((s) => s.id)).toContain("account");
  });
});

describe("GuideView", () => {
  it("filters as you type and shows a message when nothing matches", () => {
    render(<GuideView locale="vi" />);
    const box = screen.getByRole("searchbox");
    fireEvent.change(box, { target: { value: "zzzz" } });
    expect(screen.getByRole("status").textContent).toContain("Không tìm thấy");
    fireEvent.change(box, { target: { value: "mat khau" } });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getAllByText("Cài đặt và Tài khoản").length).toBeGreaterThan(0);
  });
  it("opens the section from the initial id", () => {
    render(<GuideView locale="en" initialId="vocab" />);
    expect(screen.getAllByRole("heading", { name: "Vocabulary by group and word root" }).length).toBeGreaterThan(0);
  });
});
