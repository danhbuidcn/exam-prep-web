import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const learningApiAction = vi.fn();
vi.mock("@/shared/api", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...{ learningApiAction: (...a: unknown[]) => learningApiAction(...a) },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/ielts/grammar/x",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import { PracticeRunner } from "./practice-runner";

const exercise = { id: "e1", type: "fill" as const, prompt: "She ___ to school.", options: null };
const wrong = {
  verdict: "wrong",
  answers: ["goes"],
  alreadyCorrect: false,
  explanationVi: "Ngôi thứ ba số ít thêm -es.",
  explanationEn: null,
  xp: 0,
};
const run = () =>
  render(
    <PracticeRunner
      locale="vi"
      explainLang="vi"
      mode="lesson"
      title="Present Simple"
      exitHref="/ielts/grammar"
      items={[{ lessonId: "l1", exercise }]}
      prior={{}}
      nextHref={null}
    />,
  );

describe("PracticeRunner retry", () => {
  beforeEach(() => {
    learningApiAction.mockReset();
    learningApiAction.mockResolvedValue(wrong);
  });

  it("hides the answer after a wrong first try, and a right retry says so without asking the server again", async () => {
    run();
    const box = screen.getByRole("textbox");
    fireEvent.change(box, { target: { value: "go" } });
    fireEvent.click(screen.getByRole("button", { name: /Kiểm tra/ }));
    await screen.findByTestId("retry-box");
    expect(screen.queryByText("goes")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Làm lại/ }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Goes" } });
    fireEvent.click(screen.getByRole("button", { name: /Kiểm tra/ }));
    await waitFor(() => expect(screen.getByText(/Đúng ở lần làm lại/)).toBeTruthy());
    expect(learningApiAction).toHaveBeenCalledOnce();
  });

  it("shows the answer after a second wrong try, or right away with See the answer", async () => {
    run();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "go" } });
    fireEvent.click(screen.getByRole("button", { name: /Kiểm tra/ }));
    await screen.findByTestId("retry-box");
    fireEvent.click(screen.getByRole("button", { name: /Xem đáp án/ }));
    expect(screen.getByText("goes")).toBeTruthy();
  });
});

describe("PracticeRunner reopening a finished lesson", () => {
  beforeEach(() => learningApiAction.mockReset());

  const reopen = () =>
    render(
      <PracticeRunner
        locale="vi"
        explainLang="vi"
        mode="lesson"
        title="Present Simple"
        exitHref="/ielts/grammar"
        items={[{ lessonId: "l1", exercise: { ...exercise, answers: ["goes"] } }]}
        prior={{ e1: "-go" }}
        nextHref={null}
      />,
    );

  it("shows the saved score and the chosen answer instead of question 1", () => {
    reopen();
    expect(screen.getByText("0/1 đúng")).toBeTruthy();
    expect(screen.getByText("go")).toBeTruthy();
    expect(screen.getByText("goes")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("starts again from question 1 on redo, without wiping the saved progress", () => {
    reopen();
    fireEvent.click(screen.getByRole("button", { name: "Làm lại" }));
    expect(screen.getByRole("textbox")).toHaveProperty("value", "");
    expect(screen.getByText("She ___ to school.")).toBeTruthy();
    expect(screen.queryByText("0/1 đúng")).toBeNull();
    expect(learningApiAction).not.toHaveBeenCalled();
  });
});
