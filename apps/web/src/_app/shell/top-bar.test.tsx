import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TopBar } from "./top-bar";
import { shellStatus } from "./shell-status";

const path = vi.hoisted(() => ({ current: "/ielts/plan/today" }));
vi.mock("next/navigation", () => ({ usePathname: () => path.current }));

const today = (done: number, total = 3, day = 13) => ({
  day,
  total: 364,
  finished: false,
  items: Array.from({ length: total }, (_, i) => ({ done: i < done })),
});
const bar = (status: ReturnType<typeof shellStatus>) => render(<TopBar status={status} locale="vi" />);

describe("TopBar", () => {
  it("labels each number: streak, today's tasks and progress to the target band", () => {
    bar(shellStatus(6, today(1)));
    const text = screen.getByTestId("top-bar").textContent;
    expect(text).toContain("Tới band 7.0 · 3%");
    expect(screen.getByRole("link", { name: "Hôm nay 1/3 việc" })).toHaveAttribute("href", "/ielts/plan/today");
    expect(text).not.toContain("XP");
  });

  it("still renders when today cannot be read", () => {
    bar(shellStatus(2, null));
    expect(screen.getByRole("link", { name: "Hôm nay" })).toBeInTheDocument();
  });
});

describe("TopBar on the Me screen", () => {
  it("is hidden on /ielts/me and shown elsewhere", () => {
    path.current = "/ielts/me";
    const { unmount } = bar(shellStatus(1, null));
    expect(screen.queryByTestId("top-bar")).toBeNull();
    unmount();
    path.current = "/ielts/plan/today";
    bar(shellStatus(1, null));
    expect(screen.getByTestId("top-bar")).toBeInTheDocument();
  });
});

describe("shellStatus", () => {
  it("counts the finished items of the current step and the steps already passed", () => {
    expect(shellStatus(1, today(2, 3, 91))).toMatchObject({ tasks: { done: 2, total: 3 }, target: "7.0" });
    expect(shellStatus(1, today(2, 3, 91)).roadShare).toBeCloseTo(90 / 364);
  });
  it("is full once the whole road is finished", () => {
    expect(shellStatus(1, { ...today(0, 0, 365), finished: true }).roadShare).toBe(1);
  });
});
