import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QuestionStrip } from "./question-strip";
import { TakeHeader } from "./take-header";

describe("TakeHeader", () => {
  it("renders a link exit, the title, the right slot and the second row", () => {
    render(
      <TakeHeader exit={{ label: "Thoát", href: "/ielts" }} title="Bài 1" below={<p>hàng 2</p>}>
        <button type="button">Nộp bài</button>
      </TakeHeader>,
    );
    expect(screen.getByRole("link", { name: "Thoát" }).getAttribute("href")).toBe("/ielts");
    expect(screen.getByText("Bài 1")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Nộp bài" })).toBeTruthy();
    expect(screen.getByText("hàng 2")).toBeTruthy();
  });

  it("renders a button exit that calls onClick", () => {
    const onClick = vi.fn();
    render(<TakeHeader exit={{ label: "Thoát", onClick }} />);
    fireEvent.click(screen.getByRole("button", { name: "Thoát" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("QuestionStrip", () => {
  it("shows the label, marks the current item and is read-only without onSelect", () => {
    const { container } = render(<QuestionStrip label="Câu 2/3" count={3} current={1} answered={(i) => i < 1} />);
    expect(screen.getByText("Câu 2/3")).toBeTruthy();
    expect(container.querySelectorAll("button")).toHaveLength(0);
    expect(container.querySelector('[aria-current="step"]')?.textContent).toBe("2");
  });

  it("lets the learner jump only to allowed items", () => {
    const onSelect = vi.fn();
    render(<QuestionStrip label="Câu 3/3" count={3} current={2} onSelect={onSelect} canSelect={(i) => i < 2} />);
    fireEvent.click(screen.getByRole("button", { name: "1" }));
    expect(onSelect).toHaveBeenCalledWith(0);
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
