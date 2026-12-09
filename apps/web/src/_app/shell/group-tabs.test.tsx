import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { GroupTabs } from "./group-tabs";

const path = vi.hoisted(() => ({ current: "/ielts/dictation" }));
vi.mock("next/navigation", () => ({ usePathname: () => path.current, useRouter: () => ({ prefetch: () => {} }) }));

describe("GroupTabs", () => {
  it("shows the tabs of the group and marks the current one", () => {
    path.current = "/ielts/shadowing";
    render(<GroupTabs program="ielts" locale="vi" />);
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(["Chính tả", "Shadowing", "Phát âm"]);
    expect(screen.getByRole("link", { name: "Shadowing" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Chính tả" })).not.toHaveAttribute("aria-current");
  });
  it("renders nothing on a page without a group or on a sub-page", () => {
    path.current = "/ielts/vocab";
    const { container, rerender } = render(<GroupTabs program="ielts" locale="vi" />);
    expect(container).toBeEmptyDOMElement();
    path.current = "/ielts/dictation/d1";
    rerender(<GroupTabs program="ielts" locale="vi" />);
    expect(container).toBeEmptyDOMElement();
  });
});
