import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let path = "/ielts/dashboard";
vi.mock("next/navigation", () => ({ usePathname: () => path }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/auth", async (importOriginal) => ({ ...(await importOriginal<object>()), ...{ signOut: vi.fn() } }));

import { readCache, writeCache } from "@/shared/lib";
import { fireEvent } from "@testing-library/react";
import { AccountMenuLinks } from "@/features/account-menu";
import { SidebarFooter } from "./sidebar-footer";

const status = { streak: 1, tasks: { done: 0, total: 3 }, roadShare: 0, target: "7.0" };
const unreadNote = {
  key: "srs_due:2026-11-23",
  kind: "srs_due" as const,
  params: { n: 4 },
  day: "2026-11-23",
  group: 0 as const,
  unread: true,
  stored: false,
  href: "/ielts/vocab/review",
};
const renderFooter = (notifications: (typeof unreadNote)[] = []) =>
  render(<SidebarFooter status={status} name="An" email="an@example.com" locale="vi" program="ielts" notifications={notifications} />);

describe("SidebarFooter", () => {
  it("has one way into the account (a link to Me) and the AI tutor link; no popover menu", () => {
    path = "/ielts/dashboard";
    renderFooter();
    expect(screen.getByRole("link", { name: "Tôi" }).getAttribute("href")).toBe("/ielts/me");
    expect(screen.getByRole("button", { name: /Gia sư AI/ })).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("shows the unread count on the avatar, and hides it on the Me page (Me lists it itself)", () => {
    localStorage.clear();
    path = "/ielts/dashboard";
    const { unmount } = renderFooter([unreadNote]);
    expect(screen.getByRole("link", { name: "Tôi, 1 chưa đọc" })).toBeTruthy();
    unmount();
    path = "/ielts/me";
    renderFooter([unreadNote]);
    expect(screen.getByRole("link", { name: "Tôi" })).toBeTruthy();
  });
});

describe("SidebarFooter active state", () => {
  it("marks the account block on Me pages, not on the AI tutor or elsewhere", () => {
    for (const [p, active] of [
      ["/ielts/me", true],
      ["/settings", true],
      ["/ielts/tutor", false],
      ["/ielts/practice", false],
    ] as const) {
      path = p;
      const { unmount } = renderFooter();
      const me = screen.getByRole("link", { name: "Tôi" });
      if (active) expect(me).toHaveAttribute("aria-current", "page");
      else expect(me).not.toHaveAttribute("aria-current");
      unmount();
    }
  });
});

describe("SidebarFooter tutor row", () => {
  it("toggles the side panel off the tutor page, and is the current page on it", async () => {
    const { TutorPanelProvider, useTutorPanel } = await import("@/features/tutor");
    const Probe = () => <i data-testid="open">{String(useTutorPanel().open)}</i>;
    path = "/ielts/practice";
    const { unmount } = render(
      <TutorPanelProvider>
        <SidebarFooter status={status} name="An" email="an@example.com" locale="vi" program="ielts" />
        <Probe />
      </TutorPanelProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Gia sư AI/ }));
    expect(screen.getByTestId("open").textContent).toBe("true");
    expect(screen.getByRole("button", { name: /Gia sư AI/ })).toHaveAttribute("aria-pressed", "true");
    unmount();
    path = "/ielts/tutor";
    renderFooter();
    expect(screen.getByRole("link", { name: /Gia sư AI/ })).toHaveAttribute("aria-current", "page");
  });
});

describe("AccountMenuLinks", () => {
  it("lists guide, notifications with the count, account, settings", () => {
    path = "/ielts/me";
    render(<AccountMenuLinks locale="vi" unread={1} onSignOut={async () => {}} />);
    const links = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/guide", "/ielts/dashboard/notifications", "/account", "/settings"]);
    expect(screen.getByRole("link", { name: "Thông báo, 1 chưa đọc" })).toBeTruthy();
  });

  it("signing out forgets the cached content", () => {
    path = "/ielts/me";
    writeCache("ielts-test", "t1", 1, { x: 1 });
    const onSignOut = vi.fn(async () => {});
    render(<AccountMenuLinks locale="vi" unread={0} onSignOut={onSignOut} />);
    fireEvent.click(screen.getByRole("button", { name: /Đăng xuất/ }));
    expect(readCache("ielts-test", "t1", 1)).toBeNull();
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});
