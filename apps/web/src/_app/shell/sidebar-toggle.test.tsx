import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SidebarHideButton, SidebarShowButton } from "./sidebar-toggle";

afterEach(() => {
  delete document.documentElement.dataset.sidebar;
  localStorage.clear();
});

describe("sidebar toggle", () => {
  it("hides the sidebar and remembers the choice", () => {
    render(<SidebarHideButton locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: "Ẩn thanh điều hướng" }));
    expect(document.documentElement.dataset.sidebar).toBe("hidden");
    expect(localStorage.getItem("sidebar")).toBe("hidden");
  });

  it("shows it again from the floating button", () => {
    document.documentElement.dataset.sidebar = "hidden";
    render(<SidebarShowButton locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Show navigation" }));
    expect(document.documentElement.dataset.sidebar).toBeUndefined();
    expect(localStorage.getItem("sidebar")).toBe("shown");
  });
});
