import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TutorPanel, TutorPanelProvider } from "./tutor-panel";

let path = "/ielts/dashboard";
vi.mock("next/navigation", () => ({ usePathname: () => path }));
vi.mock("next/dynamic", () => ({
  default: () => (p: { panelActions: React.ReactNode }) => <div data-testid="chat">{p.panelActions}</div>,
}));

const panel = () => (
  <TutorPanelProvider>
    <TutorPanel locale="vi" program="ielts" userId="u1" name="An" targetBand="7.0" daysLeft={30} />
  </TutorPanelProvider>
);

beforeEach(() => {
  path = "/ielts/dashboard";
  localStorage.clear();
});

describe("TutorPanel floating launcher", () => {
  it("opens from the button, hides the button, then closes with × and Esc", () => {
    render(panel());
    fireEvent.click(screen.getByTestId("tutor-fab"));
    expect(screen.getByTestId("tutor-panel")).toBeInTheDocument();
    expect(screen.queryByTestId("tutor-fab")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Đóng Gia sư AI" }));
    expect(screen.getByTestId("tutor-fab")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("tutor-fab"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("tutor-panel")).toBeNull();
  });

  it("toggles between a part of the screen and full screen", () => {
    render(panel());
    fireEvent.click(screen.getByTestId("tutor-fab"));
    expect(screen.getByTestId("tutor-panel")).toHaveAttribute("data-full", "false");
    fireEvent.click(screen.getByRole("button", { name: "Phóng to khung chat" }));
    expect(screen.getByTestId("tutor-panel")).toHaveAttribute("data-full", "true");
    fireEvent.click(screen.getByRole("button", { name: "Thu gọn khung chat" }));
    expect(screen.getByTestId("tutor-panel")).toHaveAttribute("data-full", "false");
  });

  it("opens full screen on phones (inset-0) and a partial box from md up; expand button is md-only", () => {
    render(panel());
    fireEvent.click(screen.getByTestId("tutor-fab"));
    const cls = screen.getByTestId("tutor-panel").className.split(" ");
    expect(cls).toContain("inset-0");
    expect(cls).toContain("md:w-[400px]");
    expect(screen.getByRole("button", { name: "Phóng to khung chat" }).className).toContain("hidden md:inline-flex");
  });

  it("stays hidden during a timed exam and on the tutor page", () => {
    path = "/ielts/exam/run/abc";
    const { unmount } = render(panel());
    expect(screen.queryByTestId("tutor-fab")).toBeNull();
    unmount();
    path = "/ielts/tutor";
    render(panel());
    expect(screen.queryByTestId("tutor-fab")).toBeNull();
  });

  it("shows on the exam review page", () => {
    path = "/ielts/exam/run/abc/review";
    render(panel());
    expect(screen.getByTestId("tutor-fab")).toBeInTheDocument();
  });
});
