import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TopicList } from "./topic-list";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

window.scrollTo = vi.fn();

const lesson = { title: "L", titleVi: "B", minutes: 5, status: "new" as const };
const items = Array.from({ length: 23 }, (_, i) => ({
  id: `t${i + 1}`,
  title: `Topic ${i + 1}`,
  titleVi: `Chủ đề ${i + 1}`,
  cefr: "A1",
  group: "food",
  lessons: [lesson, lesson, lesson],
}));
const data = { items, resume: { id: "t1", lesson: 0, step: "learn" as const } };

describe("TopicList paging", () => {
  it("shows 10 topics per page, no resume card, and moves with the buttons", () => {
    window.history.replaceState(null, "", "/ielts/topics");
    render(<TopicList data={data} locale="vi" />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(10);
    expect(screen.queryByText("Tiếp tục hôm nay")).toBeNull();
    expect(screen.getByText("Trang 1/3")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Trang sau"));
    expect(screen.getByText("Trang 2/3")).toBeTruthy();
    expect(screen.getByText("Chủ đề 11")).toBeTruthy();
    expect(window.location.search).toBe("?page=2");
    fireEvent.click(screen.getByLabelText("Trang sau"));
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
    expect((screen.getByLabelText("Trang sau") as HTMLButtonElement).disabled).toBe(true);
  });

  it("goes back to page 1 when a filter changes", () => {
    window.history.replaceState(null, "", "/ielts/topics?page=3");
    render(<TopicList data={data} locale="vi" />);
    expect(screen.getByText("Trang 3/3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cấp" }));
    fireEvent.click(screen.getByRole("option", { name: "A1" }));
    expect(screen.getByText("Trang 1/3")).toBeTruthy();
    expect(window.location.search).toBe("");
  });

  it("filters with compact dropdowns that open under the field", () => {
    window.history.replaceState(null, "", "/ielts/topics");
    render(<TopicList data={data} locale="vi" />);
    expect(screen.getAllByRole("button", { expanded: false })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Nhóm" }));
    expect(screen.getAllByRole("option")).toHaveLength(10);
    fireEvent.click(screen.getByRole("option", { name: "Đi lại" }));
    expect(screen.getByText("Chưa có chủ đề nào khớp")).toBeTruthy();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });
});
