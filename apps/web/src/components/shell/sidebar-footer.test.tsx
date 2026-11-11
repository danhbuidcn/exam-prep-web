import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/ielts/dashboard" }));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest} onClick={(e) => { e.preventDefault(); (rest as { onClick?: () => void }).onClick?.(); }}>{children}</a> }));
vi.mock("@/app/(auth)/actions", () => ({ signOut: vi.fn() }));

import { readCache, writeCache } from "@/lib/content-cache";
import { SidebarFooter } from "./sidebar-footer";

const renderFooter = () => render(<SidebarFooter streak={1} xp={10} level={1} name="An" email="an@example.com" locale="vi" />);

describe("SidebarFooter account popover", () => {
  it("closes after picking an item", () => {
    renderFooter();
    fireEvent.click(screen.getByRole("button", { name: "Menu tài khoản" }));
    fireEvent.click(screen.getByRole("link", { name: "Cài đặt" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on a click outside and on Escape", () => {
    renderFooter();
    const toggle = screen.getByRole("button", { name: "Menu tài khoản" });
    fireEvent.click(toggle);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("signing out forgets the cached content", () => {
    writeCache("ielts-test", "t1", 1, { x: 1 });
    renderFooter();
    fireEvent.click(screen.getByRole("button", { name: "Menu tài khoản" }));
    fireEvent.click(screen.getByRole("button", { name: /Đăng xuất/ }));
    expect(readCache("ielts-test", "t1", 1)).toBeNull();
  });
});
