import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { McqStep } from "./mcq-step";

const playAnswerSound = vi.hoisted(() => vi.fn());
vi.mock("@/shared/lib", async (load) => ({ ...(await load<object>()), playAnswerSound }));

const mcq = { q: "They got ___ last June.", options: ["married", "marry", "marriage"], answer: 0, whyVi: "get married = cưới." };

describe("McqStep retry", () => {
  it("a wrong first pick hides the answer and allows one retry; the result keeps the first pick", () => {
    const onResult = vi.fn();
    render(<McqStep id="s1" title="Điền từ" mcq={mcq} locale="vi" onResult={onResult} onNext={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /marry$/ }));
    expect(onResult).toHaveBeenCalledWith(false);
    expect(screen.getByTestId("retry-box")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Tiếp/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /Làm lại/ }));
    expect(screen.getByRole("button", { name: /marry$/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /married/ }));
    expect(screen.getByText(/Đúng ở lần làm lại/)).toBeTruthy();
    expect(onResult).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Tiếp/ })).not.toBeDisabled();
  });

  it("plays one tone per pick and offers the speaker only after a right answer", () => {
    playAnswerSound.mockClear();
    render(<McqStep id="s3" title="Điền từ" mcq={mcq} locale="vi" onResult={() => {}} onNext={() => {}} />);
    expect(screen.queryByRole("button", { name: /Nghe/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /married/ }));
    expect(playAnswerSound.mock.calls).toEqual([[true]]);
    expect(screen.getByRole("button", { name: /Nghe/ })).toBeTruthy();
  });

  it("See the answer reveals it at once", () => {
    render(<McqStep id="s2" title="Điền từ" mcq={mcq} locale="vi" onResult={() => {}} onNext={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /marriage/ }));
    fireEvent.click(screen.getByRole("button", { name: /Xem đáp án/ }));
    expect(screen.getByText(/get married = cưới/)).toBeTruthy();
  });
});
