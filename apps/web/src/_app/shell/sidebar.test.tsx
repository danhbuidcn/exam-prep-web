import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Sidebar } from "./sidebar";
import { menuFor } from "@/shared/config";
import { t } from "@exam-prep/i18n";

vi.mock("next/navigation", () => ({ usePathname: () => "/ielts/grammar", useRouter: () => ({ prefetch: () => {} }) }));

describe("Sidebar", () => {
  it("renders Today, Road, Practice in VI; Me lives in the footer, not here", () => {
    render(<Sidebar program="ielts" locale="vi" />);
    for (const i of menuFor("ielts").filter((i) => i.key !== "me")) {
      expect(screen.getByText(t("vi", i.labelKey))).toBeInTheDocument();
    }
    expect(screen.queryByRole("link", { name: "Tôi" })).toBeNull();
  });
  it("shows English labels", () => {
    render(<Sidebar program="ielts" locale="en" />);
    expect(screen.getByText("Practice")).toBeInTheDocument();
  });
  it("marks the active item", () => {
    render(<Sidebar program="ielts" locale="vi" />);
    expect(screen.getByRole("link", { name: "Luyện tập" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Lộ trình" })).not.toHaveAttribute("aria-current");
  });
});
