import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NotificationItem } from "@exam-prep/core";

let search = "";
const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
  useRouter: () => ({ replace }),
  usePathname: () => "/ielts/dashboard/notifications",
}));

const markRead = vi.fn();
vi.mock("@/shared/api", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...{ markNotificationsReadAction: (id?: string) => markRead(id) },
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import { NotificationsScreen } from "./notifications-screen";

const note = (over: Partial<NotificationItem>): NotificationItem => ({
  key: "k",
  kind: "plan_left",
  params: {},
  day: "2026-11-23",
  group: 0,
  unread: true,
  stored: false,
  href: "/ielts/plan",
  ...over,
});

const items: NotificationItem[] = [
  note({ key: "plan_left:2026-11-23", kind: "plan_left", params: { n: 5, m: 65, step: 1 } }),
  note({ key: "streak:2026-11-23", kind: "streak", params: { n: 6, met: 0 } }),
  note({
    key: "done:a",
    kind: "done",
    params: { kind: "vocab_session", xp: 25 },
    group: 1,
    day: "2026-11-22",
    unread: false,
    href: "/ielts/vocab",
  }),
  note({ key: "n1", kind: "badge", params: { title: "New badge", body: "3-day streak" }, group: 2, day: "2026-11-19", stored: true }),
];

describe("NotificationsScreen", () => {
  beforeEach(() => {
    localStorage.clear();
    markRead.mockReset();
    replace.mockReset();
    search = "";
  });

  it("lists notifications by day with the unread count", () => {
    render(<NotificationsScreen items={items} locale="vi" />);
    expect(screen.getByTestId("unread-chip").textContent).toBe("3 chưa đọc");
    expect(screen.getByRole("heading", { name: "Hôm nay" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Hôm qua" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Trước đó" })).toBeTruthy();
    expect(screen.getByText("Hôm nay còn 5 mục (khoảng 65 phút) để xong Bước 1")).toBeTruthy();
    expect(screen.getByText("Chuỗi 6 ngày liên tiếp · làm 1 mục để giữ chuỗi")).toBeTruthy();
    expect(screen.getByText("Xong: Học từ vựng · +25 XP")).toBeTruthy();
    expect(screen.getByText("Huy hiệu mới: 3-day streak")).toBeTruthy();
    expect(screen.getByText("19/11/2026")).toBeTruthy();
  });

  it("mark all as read clears the dots, remembers it on the device and reads stored notes on the server", () => {
    render(<NotificationsScreen items={items} locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }));
    expect(screen.getByTestId("unread-chip").textContent).toBe("Đã đọc hết");
    expect(screen.queryAllByRole("img", { name: "Chưa đọc" })).toHaveLength(0);
    expect(markRead).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem("notif-read")!)).toContain("plan_left:2026-11-23");
  });

  it("keeps today's reminders read after a reload", () => {
    localStorage.setItem("notif-read", JSON.stringify(["plan_left:2026-11-23", "streak:2026-11-23", "n1"]));
    render(<NotificationsScreen items={items} locale="vi" />);
    expect(screen.getByTestId("unread-chip").textContent).toBe("Đã đọc hết");
    expect((screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows the empty state", () => {
    render(<NotificationsScreen items={[]} locale="vi" />);
    expect(within(screen.getByTestId("notif-empty")).getByText("Chưa có thông báo")).toBeTruthy();
  });

  it("shows the error state when the list failed to load", () => {
    render(<NotificationsScreen items={null} locale="vi" />);
    expect(within(screen.getByRole("alert")).getByText("Không tải được thông báo")).toBeTruthy();
  });

  it("tells how to unblock when the browser blocks notifications", () => {
    vi.stubGlobal("Notification", { permission: "denied", requestPermission: vi.fn() });
    render(<NotificationsScreen items={[]} locale="vi" />);
    expect(screen.getByTestId("perm-blocked").textContent).toContain("Trình duyệt đang chặn thông báo");
    vi.unstubAllGlobals();
  });

  it("offers to turn on reminders while the browser has not been asked", () => {
    vi.stubGlobal("Notification", { permission: "default", requestPermission: vi.fn() });
    render(<NotificationsScreen items={[]} locale="vi" />);
    expect(within(screen.getByTestId("perm-ask")).getByRole("button", { name: "Bật nhắc học" })).toBeTruthy();
    vi.unstubAllGlobals();
  });

  it("shows 20 at a time and adds the rest with 'Xem thêm'", () => {
    const many = Array.from({ length: 27 }, (_, i) =>
      note({ key: `n${i}`, kind: "note", params: { title: `Note ${i}`, body: "x" }, stored: true, unread: false, group: 2 }),
    );
    render(<NotificationsScreen items={many} locale="vi" />);
    expect(screen.getAllByRole("listitem").length).toBe(20);
    expect(screen.getByTestId("list-count").textContent).toBe("27 kết quả");
    fireEvent.click(screen.getByRole("button", { name: "Xem thêm 7" }));
    expect(screen.getAllByRole("listitem").length).toBe(27);
  });

  it("searches the shown text without accents and keeps only matches", () => {
    search = "q=huy hieu";
    const list = [
      note({ key: "n1", kind: "badge", params: { title: "Huy hiệu mới", body: "3 ngày liên tiếp" }, stored: true }),
      note({ key: "n2", kind: "note", params: { title: "Khác", body: "không liên quan" }, stored: true }),
    ];
    render(<NotificationsScreen items={list} locale="vi" />);
    expect(screen.getByTestId("list-count").textContent).toBe("1 kết quả");
  });

  it("keeps only unread notifications with ?unread=1", () => {
    search = "unread=1";
    render(<NotificationsScreen items={items} locale="vi" />);
    expect(screen.getByTestId("list-count").textContent).toBe("3 kết quả");
  });

  it("marks a stored note read in the DB when its row is clicked", () => {
    render(<NotificationsScreen items={items} locale="vi" />);
    const chip = screen.getByTestId("unread-chip").textContent;
    const row = screen.getAllByTestId("notification").find((r) => r.textContent?.includes("3-day streak"))!;
    fireEvent.click(row);
    expect(markRead).toHaveBeenCalledWith("n1");
    expect(screen.getByTestId("unread-chip").textContent).not.toBe(chip);
  });
});
