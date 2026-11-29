import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Sidebar } from "./sidebar";
import { menuFor } from "@/lib/nav";
import { t } from "@/lib/i18n";

vi.mock("next/navigation", () => ({ usePathname: () => "/ielts/grammar", useRouter: () => ({ prefetch: () => {} }) }));

describe("Sidebar", () => {
  it("renders all IELTS labels in VI", () => {
    render(<Sidebar program="ielts" locale="vi" />);
    for (const i of menuFor("ielts")) {
      expect(screen.getByText(t("vi", i.labelKey))).toBeInTheDocument();
    }
  });
  it("shows English labels", () => {
    render(<Sidebar program="ielts" locale="en" />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });
  it("marks the active item", () => {
    render(<Sidebar program="ielts" locale="vi" />);
    expect(screen.getByRole("link", { name: t("vi", "nav.grammar") })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Tổng quan/ })).not.toHaveAttribute("aria-current");
  });
});
