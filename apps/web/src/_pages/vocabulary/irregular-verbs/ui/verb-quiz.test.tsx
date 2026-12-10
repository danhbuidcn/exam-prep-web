import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { IrregularVerb } from "@exam-prep/core/src/modules/vocabulary/domain/irregular-verbs";
import { VerbQuiz } from "./verb-quiz";

const go: IrregularVerb = { base: "go", past: "went", pp: "gone", vi: "đi", pattern: "ABC", level: "A1" };
const type = (v2: string, v3: string) => {
  fireEvent.change(screen.getByLabelText(/V2/), { target: { value: v2 } });
  fireEvent.change(screen.getByLabelText(/V3/), { target: { value: v3 } });
  fireEvent.click(screen.getByRole("button", { name: "Kiểm tra" }));
};

describe("VerbQuiz", () => {
  it("a right first answer counts as known and scores", () => {
    const onKnown = vi.fn();
    render(<VerbQuiz pool={[go]} locale="vi" onKnown={onKnown} onDone={() => {}} />);
    type("Went", "gone");
    expect(onKnown).toHaveBeenCalledWith("go");
    fireEvent.click(screen.getByRole("button", { name: "Xem kết quả" }));
    expect(screen.getByTestId("iv-summary").textContent).toContain("Đúng 1/1");
  });

  it("a wrong first answer hides the forms, allows one retry, and does not count", () => {
    const onKnown = vi.fn();
    render(<VerbQuiz pool={[go]} locale="vi" onKnown={onKnown} onDone={() => {}} />);
    type("goed", "goed");
    expect(screen.getByTestId("retry-box")).toBeTruthy();
    expect(screen.queryByText(/went – gone/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Làm lại/ }));
    type("went", "gone");
    expect(screen.getByText(/Đúng ở lần làm lại/)).toBeTruthy();
    expect(onKnown).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Xem kết quả" }));
    expect(screen.getByTestId("iv-summary").textContent).toContain("Đúng 0/1");
  });
});
