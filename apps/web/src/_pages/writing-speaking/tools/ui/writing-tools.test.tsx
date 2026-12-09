import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const actions = vi.hoisted(() => ({ gradePastedAction: vi.fn(), sampleAction: vi.fn() }));
vi.mock("../api/writing-tools-actions", () => actions);

import { WritingTools } from "./writing-tools";

const essay = (n: number) => Array.from({ length: n }, () => "word").join(" ");
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => vi.clearAllMocks());

describe("WritingTools", () => {
  it("grade stays disabled under 125 words and shows the live count", () => {
    render(<WritingTools locale="en" initialTab="grade" />);
    type("Your essay", essay(60));
    expect(screen.getByText("60 words · minimum 125")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Grade" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("grades a long essay and shows the band", async () => {
    actions.gradePastedAction.mockResolvedValue({
      status: "done",
      result: {
        bands: { task: 6, coherence: 6.5, lexical: 6, grammar: 6, overall: 6.5 },
        criteria_comments: { task: "a", coherence: "b", lexical: "c", grammar: "d" },
        strengths: ["x"],
        improvement: [{ title: "Linking", detail: "use more linkers", priority: true }],
        issues: [],
        wordCount: 130,
      },
    });
    render(<WritingTools locale="en" initialTab="grade" />);
    type("Prompt (optional)", "Is remote work good?");
    type("Your essay", essay(130));
    fireEvent.click(screen.getByRole("button", { name: "Grade" }));
    await waitFor(() => expect(screen.getByTestId("overall-band").textContent).toBe("6.5"));
    expect(actions.gradePastedAction).toHaveBeenCalledWith("Is remote work good?", essay(130));
  });

  it("says so when the daily limit is used up", async () => {
    actions.gradePastedAction.mockResolvedValue({ status: "quota" });
    render(<WritingTools locale="en" initialTab="grade" />);
    type("Your essay", essay(130));
    fireEvent.click(screen.getByRole("button", { name: "Grade" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("No AI turns left today"));
  });

  it("sample needs a prompt of 10 characters, then shows the essay and word count", async () => {
    actions.sampleAction.mockResolvedValue({
      status: "done",
      result: {
        text: "Sample essay text",
        wordCount: 3,
        analysis: { structure: [{ quote: "Sample", note: "Clear opening" }], vocab: [], grammar: [], cohesion: [] },
      },
    });
    render(<WritingTools locale="en" initialTab="sample" />);
    const write = screen.getByRole("button", { name: "Write a sample" }) as HTMLButtonElement;
    expect(write.disabled).toBe(true);
    type("Prompt", "Is remote work good for everyone?");
    expect(write.disabled).toBe(false);
    fireEvent.click(screen.getByRole("radio", { name: "8.0" }));
    fireEvent.click(write);
    await waitFor(() => expect(screen.getByText("Sample essay text")).toBeTruthy());
    expect(actions.sampleAction).toHaveBeenCalledWith("Is remote work good for everyone?", 8, "");
    expect(screen.getByText("Sample · aiming at band 8.0 · 3 words")).toBeTruthy();
  });
});
