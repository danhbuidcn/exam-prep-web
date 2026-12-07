import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildGrammarCards } from "@exam-prep/core/src/study/grammar-cards";
import { LessonCards } from "./lesson-cards";

vi.mock("@/components/ui/sprout.css", () => ({}));

const content = `## A. Thói quen
Dùng hiện tại đơn cho việc lặp lại.
IELTS Speaking: *I usually go to the gym.*

**Không nói:** ✗ I go always. → ✓ I always go.
**Vì sao:** Trạng từ đứng trước động từ thường.`;
const cards = buildGrammarCards({ name: "Habits", focus: "Nói thói quen.", content });

describe("LessonCards", () => {
  it("walks intro → teach → mistake → tap question → recap → explain → done, locking Next until the tap", () => {
    render(<LessonCards cards={cards} locale="vi"><p>Luyện bài này</p></LessonCards>);
    const next = () => screen.getByRole("button", { name: /^(Bắt đầu|Tiếp|Hoàn thành)$/ });
    expect(screen.getByText(`Thẻ 1/${cards.length}`)).toBeTruthy();
    expect(screen.queryByText("Luyện bài này")).toBeNull();
    fireEvent.click(next()); // teach
    expect(screen.getByText("Dùng hiện tại đơn cho việc lặp lại.")).toBeTruthy();
    fireEvent.click(next()); // mistake
    expect(screen.getByText("Đừng nhầm")).toBeTruthy();
    fireEvent.click(next()); // check
    expect((next() as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /I go always\./ }));
    expect(screen.getByRole("status").textContent).toMatch(/Chưa đúng\.|Đúng rồi!/);
    expect(screen.getByRole("status").textContent).toContain("Trạng từ đứng trước động từ thường.");
    expect((next() as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(next()); // recap
    expect(screen.getByText("Nhớ 3 ý")).toBeTruthy();
    fireEvent.click(next()); // explain
    expect(screen.getByLabelText(/bài này dạy điều gì/)).toBeTruthy();
    fireEvent.click(next()); // finish
    expect(screen.getByText("Xong bài rồi!")).toBeTruthy();
    expect(screen.getByText("Luyện bài này")).toBeTruthy();
  });

  it("goes back one card and keeps the answer", () => {
    render(<LessonCards cards={cards} locale="vi" />);
    const next = () => screen.getByRole("button", { name: /^(Bắt đầu|Tiếp|Hoàn thành)$/ });
    for (let i = 0; i < 3; i++) fireEvent.click(next());
    fireEvent.click(screen.getByRole("button", { name: /I go always\./ }));
    fireEvent.click(screen.getByRole("button", { name: "Quay lại" }));
    expect(screen.getByText("Đừng nhầm")).toBeTruthy();
    fireEvent.click(next());
    expect(screen.getByRole("status").textContent).toContain("Trạng từ đứng trước động từ thường.");
  });
});
