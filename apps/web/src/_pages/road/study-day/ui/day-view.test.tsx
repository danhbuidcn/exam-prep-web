import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RoadDays, TodayView } from "@exam-prep/core";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/entities/learning-road", async (importOriginal) => ({ ...(await importOriginal<object>()), ...{ markDayDoneAction: vi.fn() } }));
vi.mock("./today.css", () => ({}));

import { TodayScreen } from "./day-view";
import { RoadScreen } from "./road-screen";

const item = (n: number, over: Partial<TodayView["items"][number]> = {}) => ({
  key: `d37i${n}`,
  kind: "grammar" as const,
  ref: "grammar:a1a2/to-be#1",
  title: `Mục ${n}`,
  minutes: 10,
  required: n === 1,
  done: false,
  href: `/ielts/grammar?from=road&node=d37i${n}`,
  ...over,
});
const plan = (over: Partial<TodayView> = {}): TodayView => ({
  day: 37,
  total: 364,
  finished: false,
  tier: "foundation",
  unit: 4,
  title: "Ngữ pháp",
  goal: "x",
  items: [item(1), item(2), item(3)],
  minutes: 30,
  next: 0,
  reached: false,
  allDone: false,
  tag: null,
  pace: {
    pace: 12,
    studyDay: 37,
    kind: "on" as const,
    days: 0,
    minimum: 1,
    target: 1,
    doneToday: 0,
    reached: false,
    finishOn: "2027-11-26",
  },
  startDay: 1,
  streak: 3,
  week: [1, 2, 3, 4, 5, 6, 7].map((d) => ({ day: 36 + d, dot: d === 2 ? ("now" as const) : ("later" as const) })),
  surveyed: true,
  band: null,
  upcoming: [{ day: 38, title: "Bước sau", minutes: 30, kinds: ["reading"] }],
  ...over,
});

describe("TodayScreen", () => {
  it("shows the day, its items and one start button to the next item", () => {
    render(<TodayScreen plan={plan()} locale="vi" />);
    expect(screen.getByTestId("day-eyebrow").textContent).toContain("Bước 37 / 364");
    expect(screen.getAllByTestId("day-item")).toHaveLength(3);
    const go = screen.getByTestId("day-go");
    expect(go.textContent).toBe("Bắt đầu");
    expect(go.getAttribute("href")).toContain("node=d37i1");
    expect(screen.queryByTestId("day-reached")).toBeNull();
  });

  it("shows the next steps as locked, and nothing when there are none", () => {
    const { unmount } = render(<TodayScreen plan={plan()} locale="vi" />);
    expect(screen.getByTestId("day-upcoming").textContent).toContain("Bước 38 · 30 phút");
    expect(screen.getByTestId("day-upcoming").textContent).toContain("Bước sau");
    unmount();
    render(<TodayScreen plan={plan({ upcoming: [] })} locale="vi" />);
    expect(screen.queryByTestId("day-upcoming")).toBeNull();
  });

  it("says continue once an item is done, and goal met with a button to the next step when today's target is reached", () => {
    const { rerender } = render(<TodayScreen plan={plan({ items: [item(1, { done: true }), item(2), item(3)], next: 1 })} locale="vi" />);
    expect(screen.getByTestId("day-go").textContent).toBe("Làm tiếp");
    rerender(
      <TodayScreen
        plan={plan({ items: [item(1), item(2), item(3)], next: 0, reached: true, pace: { ...plan().pace, reached: true, doneToday: 1 } })}
        locale="vi"
      />,
    );
    expect(screen.getByTestId("day-reached").textContent).toContain("Đã đạt hôm nay");
    expect(screen.getByTestId("day-go").textContent).toBe("Học tiếp Bước 37");
  });

  it("shows today's goal by pace, the standing against the plan and the expected finish", () => {
    const six = {
      pace: 6 as const,
      studyDay: 40,
      kind: "ahead" as const,
      days: 3,
      minimum: 2,
      target: 2,
      doneToday: 1,
      reached: false,
      finishOn: "2027-04-30",
    };
    const { rerender } = render(<TodayScreen plan={plan({ pace: six })} locale="vi" />);
    expect(screen.getByTestId("pace-goal").textContent).toBe("Hôm nay: Bước 37 → 38 (2 bước)");
    expect(screen.getByTestId("pace-card").textContent).toContain("Tối thiểu 2 bước để giữ chuỗi · còn 1");
    expect(screen.getByTestId("pace-chip").textContent).toBe("Đi trước 3 ngày");
    expect(screen.getByTestId("pace-card").textContent).toContain("Dự kiến xong 30/04/2027");
    rerender(<TodayScreen plan={plan({ pace: { ...six, kind: "behind", days: -2 } })} locale="vi" />);
    expect(screen.getByTestId("pace-chip").textContent).toBe("Chậm 2 ngày");
    expect(screen.getByTestId("pace-chip").getAttribute("href")).toBe("/ielts/plan/pace");
    rerender(<TodayScreen plan={plan()} locale="en" />);
    expect(screen.getByTestId("pace-goal").textContent).toBe("Today: Step 37 (1 step)");
    expect(screen.getByTestId("pace-chip").textContent).toBe("On track");
  });

  it("has no button when no item is left", () => {
    render(<TodayScreen plan={plan({ items: [item(1, { done: true })], next: -1, reached: true, allDone: true })} locale="en" />);
    expect(screen.queryByTestId("day-go")).toBeNull();
  });

  it("explains the start day and the missing survey", () => {
    const { rerender } = render(<TodayScreen plan={plan({ startDay: 202, band: 5.5 })} locale="vi" />);
    expect(screen.getByTestId("day-why").textContent).toContain("bước 202");
    rerender(<TodayScreen plan={plan({ surveyed: false })} locale="vi" />);
    expect(screen.getByTestId("day-why").textContent).toContain("Chưa có khảo sát");
  });

  it("has a right column with streak, week and the four tiers (shown from 1024px)", () => {
    render(<TodayScreen plan={plan({ reached: true, day: 100 })} locale="vi" />);
    const side = screen.getByTestId("day-side");
    expect(side.textContent).toContain("Chuỗi ngày");
    expect(side.textContent).toContain("Đã đạt hôm nay");
    expect(screen.getByTestId("day-side-week").children).toHaveLength(7);
    const tiers = side.querySelectorAll("[data-state]");
    expect(tiers).toHaveLength(4);
    expect([...tiers].map((el) => el.getAttribute("data-state"))).toEqual(["past", "now", "later", "later"]);
    expect(side.textContent).toContain("Bước 100");
  });

  it("has the Hôm nay / Lộ trình tabs: Today is a shortcut, the road is the map", () => {
    render(<TodayScreen plan={plan()} locale="vi" />);
    const tabs = within(screen.getByTestId("day-tabs")).getAllByRole("tab");
    expect(tabs.map((a) => [a.textContent, a.getAttribute("href"), a.getAttribute("aria-selected")])).toEqual([
      ["Hôm nay", "/ielts/plan/today", "true"],
      ["Lộ trình", "/ielts/plan", "false"],
    ]);
  });

  it("shows the day goal and asks for one required item while the streak is not kept", () => {
    render(<TodayScreen plan={plan({ goal: "Đọc đúng 's" })} locale="vi" />);
    expect(screen.getByText("Đọc đúng 's")).toBeTruthy();
    expect(screen.getByTestId("day-side").textContent).toContain("Xong 1 bước để giữ chuỗi");
  });

  it("ends with the finished card", () => {
    render(<TodayScreen plan={plan({ finished: true, day: 365, items: [], tier: null })} locale="en" />);
    expect(screen.getByTestId("day-end").textContent).toContain("You finished");
  });
});

describe("RoadScreen", () => {
  const week = (n: number, current: boolean) => ({
    week: n,
    tier: "pre" as const,
    unit: 1,
    topic: "family",
    topicVi: "Gia đình",
    done: 0,
    total: 2,
    current,
    days: [
      { day: n * 2 - 1, title: "Phát âm", state: current ? ("current" as const) : ("locked" as const) },
      { day: n * 2, title: "Ngữ pháp", state: "locked" as const },
    ],
  });
  const road: RoadDays = { current: 1, total: 364, startDay: 1, tier: "pre", unit: 1, weeks: [week(1, true), week(2, false)] };

  it("opens the current week and toggles another", () => {
    render(<RoadScreen road={road} locale="vi" />);
    expect(screen.getAllByTestId("day-row")).toHaveLength(2);
    expect(screen.getAllByTestId("day-row")[1].getAttribute("data-state")).toBe("locked");
    fireEvent.click(screen.getAllByRole("button", { name: /Tuần 2/ })[0]);
    expect(screen.getAllByTestId("day-row")).toHaveLength(4);
  });

  it("is the list view: a way back to the map, no Today tabs", () => {
    render(<RoadScreen road={road} locale="vi" />);
    expect(screen.getByTestId("day-road-back").getAttribute("href")).toBe("/ielts/plan");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Dạng danh sách");
    expect(screen.queryByTestId("day-tabs")).toBeNull();
    expect(screen.getAllByTestId("day-row")[0].getAttribute("data-state")).toBe("current");
    expect(screen.getAllByTestId("day-row")[0].querySelector("a")!.getAttribute("href")).toBe("/ielts/plan/today");
  });

  it("notes the days skipped by the survey", () => {
    render(<RoadScreen road={{ ...road, startDay: 41 }} locale="en" />);
    expect(screen.getByTestId("day-skipped").textContent).toContain("Days 1–40");
  });
});
