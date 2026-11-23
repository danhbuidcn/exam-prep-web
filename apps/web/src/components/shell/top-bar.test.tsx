import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopBar } from "./top-bar";

const renderBar = (goal: { xpToday: number; goalXp: number; met: boolean }) =>
  render(<TopBar streak={6} xp={860} level={12} levelShare={0.1} goal={goal} locale="vi" />);

describe("TopBar goal ring", () => {
  it("shows XP today against the goal before anything is done", () => {
    renderBar({ xpToday: 0, goalXp: 40, met: false });
    const ring = screen.getByRole("img", { name: "Mục tiêu hôm nay: 0/40 XP" });
    expect(ring.dataset.met).toBe("false");
    expect(ring.textContent).toBe("0%");
  });

  it("is full once any item is done today, even below the XP goal", () => {
    renderBar({ xpToday: 10, goalXp: 40, met: true });
    const ring = screen.getByRole("img", { name: "Mục tiêu hôm nay: 10/40 XP" });
    expect(ring.dataset.met).toBe("true");
    expect(ring.textContent).toBe("100%");
  });

  it("shows streak, XP and level", () => {
    renderBar({ xpToday: 0, goalXp: 40, met: false });
    expect(screen.getByTestId("top-bar").textContent).toContain("860 XP · Cấp 12");
  });
});
