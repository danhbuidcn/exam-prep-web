import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/ielts/dashboard" }));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest} onClick={(e) => { e.preventDefault(); (rest as { onClick?: () => void }).onClick?.(); }}>{children}</a> }));
vi.mock("@/app/(auth)/actions", () => ({ signOut: vi.fn() }));

import { readCache, writeCache } from "@/lib/content-cache";
import { SidebarFooter } from "./sidebar-footer";

const status = { streak: 1, tasks: { done: 0, total: 3 }, roadShare: 0, target: "7.0" };
const renderFooter = () => render(<SidebarFooter status={status} name="An" email="an@example.com" locale="vi" />);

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

  it("notifications live in the account block: red count on the avatar, under the guide link, the first item opens the box", () => {
    localStorage.clear();
    const notifications = [
      { key: "srs_due:2026-11-23", kind: "srs_due" as const, params: { n: 4 }, day: "2026-11-23", group: 0 as const, unread: true, stored: false, href: "/ielts/vocab/review" },
    ];
    render(<SidebarFooter status={status} name="An" email="an@example.com" locale="vi" notifications={notifications} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu tài khoản, 1 chưa đọc" }));
    const items = screen.getAllByRole("menu")[0].querySelectorAll("a, button");
    expect(items[0].textContent).toContain("Hướng dẫn sử dụng");
    expect(items[0].getAttribute("href")).toBe("/guide");
    expect(items[1].textContent).toContain("Thông báo");
    fireEvent.click(screen.getByRole("button", { name: "Thông báo, 1 chưa đọc" }));
    const box = screen.getByRole("dialog", { name: "Thông báo" });
    expect(box.textContent).toContain("Có 4 từ đang chờ ôn");
    fireEvent.click(screen.getByRole("button", { name: "Đánh dấu đã đọc" }));
    expect(screen.getByRole("button", { name: "Menu tài khoản" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("signing out forgets the cached content", () => {
    writeCache("ielts-test", "t1", 1, { x: 1 });
    renderFooter();
    fireEvent.click(screen.getByRole("button", { name: "Menu tài khoản" }));
    fireEvent.click(screen.getByRole("button", { name: /Đăng xuất/ }));
    expect(readCache("ielts-test", "t1", 1)).toBeNull();
  });
});
