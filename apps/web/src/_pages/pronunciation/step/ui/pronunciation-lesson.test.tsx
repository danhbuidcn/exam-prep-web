import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PronResult, PronStepView } from "@exam-prep/core";
import { startPronAction } from "../api/pronunciation-step-actions";
import { PronLesson } from "./pronunciation-lesson";

vi.mock("./pron.css", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("../api/pronunciation-step-actions", () => ({
  startPronAction: vi.fn(async () => ({ ok: false })),
  sayPronAction: vi.fn(),
  finishPronAction: vi.fn(),
}));

const step = { code: "s0-1", unitNo: 0, stepNo: 1, kind: "learn", cards: [{ examples: [] }] } as unknown as PronStepView;
const prior = {
  code: "s0-1",
  unitNo: 0,
  stepNo: 1,
  kind: "learn",
  percent: 88,
  passed: true,
  correct: 7,
  counted: 8,
  wrong: [],
  opened: null,
  unitDone: null,
  hasCards: true,
} as unknown as PronResult;

describe("PronLesson reopened from the road", () => {
  it("shows the saved result without starting a run, until the learner asks to redo", () => {
    render(<PronLesson step={step} locale="vi" roadNode={null} prior={prior} />);
    expect(screen.getByTestId("pn-result").textContent).toContain("88%");
    expect(startPronAction).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("pn-again"));
    expect(startPronAction).toHaveBeenCalledWith("s0-1");
  });
});
