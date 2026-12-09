import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MapDay, MapUnit, RoadMapData, TodayView } from "@exam-prep/core";
import { ROAD_DAY_JUST_KEY } from "@/entities/learning-road";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
const actions = vi.hoisted(() => ({ loadRoadMapUnitAction: vi.fn() }));
vi.mock("@/entities/learning-road", async (importOriginal) => ({ ...(await importOriginal<object>()), ...actions }));
vi.mock("@/entities/learning-road/ui/road.css", () => ({}));

import { DayMap } from "./day-map";

const topics = ["family", "daily-life", "education"];
const unitOf = (n: number, over: Partial<MapUnit> = {}): MapUnit => ({
  unit: n,
  tier: n <= 4 ? "pre" : "foundation",
  topic: topics[n % 3],
  topicVi: `Chủ đề ${n}`,
  focusVi: "Phát âm, ngữ pháp",
  firstDay: (n - 1) * 10 + 1,
  lastDay: n * 10,
  state: n < 4 ? "past" : n === 4 ? "current" : "future",
  mastered: false,
  done: n < 4 ? 10 : n === 4 ? 6 : 0,
  total: 10,
  ...over,
});
const dayOf = (day: number, over: Partial<MapDay> = {}): MapDay => ({
  day,
  state: day < 37 ? "done" : day === 37 ? "current" : "locked",
  kind: day % 10 === 0 ? "check" : day % 10 === 9 ? "review" : "normal",
  milestone: null,
  title: `Bài ${day}`,
  goal: "Mục tiêu của ngày",
  items: [1, 2, 3].map((i) => ({
    key: `d${day}i${i}`,
    kind: "grammar" as const,
    title: `Mục ${i} của ngày ${day}`,
    minutes: 10,
    required: i === 1,
    done: day < 37 || (day === 37 && i === 1),
  })),
  done: day < 37 ? 3 : day === 37 ? 1 : 0,
  reached: day < 37,
  mastered: false,
  ...over,
});
const map = (over: Partial<RoadMapData> = {}): RoadMapData => ({
  current: 37,
  total: 364,
  startDay: 1,
  finished: false,
  streak: 6,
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
  exam: { questions: 20, minutes: 10 },
  unit: 4,
  currentUnit: 4,
  units: Array.from({ length: 36 }, (_, i) => unitOf(i + 1)),
  milestones: [14, 26, 31, 36].map((unit, i) => ({ m: i + 1, band: [5, 6, 6.5, 7][i], unit, day: [141, 262, 313, 364][i] })),
  days: Array.from({ length: 10 }, (_, i) => dayOf(31 + i)),
  ...over,
});
const today = (over: Partial<TodayView> = {}): TodayView => ({
  day: 37,
  total: 364,
  finished: false,
  tier: "pre",
  unit: 4,
  title: "Bài 37",
  goal: "x",
  minutes: 30,
  next: 1,
  reached: true,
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
  streak: 6,
  surveyed: true,
  band: 5.5,
  upcoming: [],
  items: [1, 2, 3].map((i) => ({
    key: `d37i${i}`,
    kind: "grammar" as const,
    ref: "x",
    title: `Mục ${i} của ngày 37`,
    minutes: 10,
    required: i === 1,
    done: i === 1,
    href: `/ielts/grammar?from=road&node=d37i${i}`,
  })),
  week: [36, 37, 38, 39, 40, 41, 42].map((d) => ({
    day: d,
    dot: d < 37 ? ("done" as const) : d === 37 ? ("now" as const) : ("later" as const),
  })),
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = vi.fn();
  sessionStorage.clear();
});

describe("DayMap", () => {
  it("draws only the current unit: one lit node, locked nodes, check and review captions", () => {
    render(<DayMap map={map()} today={today()} locale="vi" />);
    expect(document.querySelectorAll(".road-un")).toHaveLength(10);
    expect(document.querySelectorAll(".road-un.lit")).toHaveLength(1);
    expect(screen.getByTestId("day-37").getAttribute("aria-label")).toBe("Bước 37 · Bài 37: 3 mục · bước hôm nay, 1/3 mục, bấm để xem mục");
    expect(screen.getByTestId("day-38").getAttribute("aria-label")).toContain("đang khoá");
    expect(screen.getByText("Kiểm tra chặng")).toBeTruthy();
    expect(screen.getByText("Ôn tập")).toBeTruthy();
    expect(screen.getByText("Tiếp tục")).toBeTruthy();
    expect(screen.getByTestId("unit-banner").textContent).toContain("Chặng 4");
    expect(screen.getByTestId("unit-banner").textContent).toContain("6/10 bước");
  });

  it("has the top bar (band, milestone, streak, Today link) and the right column with the Today shortcut", () => {
    render(<DayMap map={map()} today={today()} locale="vi" />);
    expect(document.querySelector(".rband")!.textContent).toContain("5.5");
    expect(document.querySelector(".rms-t")!.textContent).toBe("Mốc 1 · Chặng 4/14");
    expect(screen.getByTestId("map-streak").textContent).toBe("6");
    expect(screen.getByTestId("map-today-link").getAttribute("href")).toBe("/ielts/plan/today");
    expect(screen.getByTestId("map-card").textContent).toContain("Bước 37 · Bài 37");
    expect(screen.getByTestId("map-today-go").getAttribute("href")).toContain("node=d37i2");
    expect(screen.getByTestId("map-today-go").textContent).toBe("Làm tiếp");
    expect(screen.getByTestId("map-side").textContent).toContain("Kiểm tra mốc ở bước 141");
  });

  it("a locked node only shakes and toasts; a done node opens its card under the node", () => {
    render(<DayMap map={map()} today={today()} locale="vi" />);
    fireEvent.click(screen.getByTestId("day-38"));
    expect(toastMock).toHaveBeenCalledWith("Xong Bước 37 để mở", { description: "Còn 2 mục hôm nay" });
    expect(document.querySelector(".upop")).toBeNull();
    fireEvent.click(screen.getByTestId("day-36"));
    const pop = document.querySelector(".upop")!;
    expect(pop.textContent).toContain("Bước 36 · Bài 36");
    expect(pop.textContent).toContain("Đã xong 3/3 mục");
    expect(pop.querySelectorAll("a")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(document.querySelector(".upop")).toBeNull();
  });

  it("the current day's card starts the next item with the road link", () => {
    render(<DayMap map={map()} today={today()} locale="vi" />);
    fireEvent.click(screen.getByTestId("day-37"));
    const starts = [...document.querySelectorAll(".upop a.btn")];
    expect(starts).toHaveLength(2);
    expect(starts[0].getAttribute("href")).toContain("node=d37i2");
    expect(document.querySelector(".upop .rwi.lit")!.textContent).toContain("Gợi ý");
  });

  it("opens the unit list, picks another unit and loads its days once", async () => {
    actions.loadRoadMapUnitAction.mockResolvedValue(Array.from({ length: 10 }, (_, i) => dayOf(21 + i, { state: "done" })));
    render(<DayMap map={map()} today={today()} locale="vi" />);
    fireEvent.click(screen.getByTestId("unit-banner"));
    expect(document.querySelectorAll(".upk-i")).toHaveLength(36);
    fireEvent.click(document.querySelector('.upk-i[data-unit="3"]')!);
    await waitFor(() => expect(screen.getByTestId("day-21")).toBeTruthy());
    expect(actions.loadRoadMapUnitAction).toHaveBeenCalledWith(3);
    expect(screen.getByTestId("unit-banner").textContent).toContain("Chặng 3");
    expect(screen.getByTestId("unit-banner").textContent).toContain("đã xong");
    expect(screen.getByTestId("map-card").textContent).toContain("Bước 37");
    fireEvent.click(screen.getByRole("button", { name: "Chặng sau" }));
    expect(actions.loadRoadMapUnitAction).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("day-37")).toBeTruthy();
  });

  it("previews a later unit as locked and says so in the banner and the next button", async () => {
    actions.loadRoadMapUnitAction.mockResolvedValue(Array.from({ length: 10 }, (_, i) => dayOf(41 + i, { state: "locked" })));
    render(<DayMap map={map()} today={today()} locale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: /Xem trước chặng 5/ }));
    await waitFor(() => expect(screen.getByTestId("day-41")).toBeTruthy());
    expect(screen.getByTestId("unit-banner").textContent).toContain("Chưa mở · 10 bước");
    expect(document.querySelectorAll(".road-un.st-locked")).toHaveLength(10);
  });

  it("shows a toast about the item just finished and pops that day once", async () => {
    sessionStorage.setItem(ROAD_DAY_JUST_KEY, JSON.stringify({ day: 37, key: "d37i1", allDone: false }));
    render(<DayMap map={map()} today={today()} locale="vi" />);
    await act(async () => {});
    expect(toastMock).toHaveBeenCalledWith("Xong: Mục 1 của ngày 37", { description: "Bước 37 · 1/3 mục" });
    expect(screen.getByTestId("day-37").className).toContain("just");
    expect(sessionStorage.getItem(ROAD_DAY_JUST_KEY)).toBeNull();
  });

  it("marks skipped days, an unfinished road and the lit node of a milestone day", () => {
    const skipped = map({ startDay: 31, days: Array.from({ length: 10 }, (_, i) => dayOf(21 + i, { state: "skipped" })), unit: 3 });
    const { unmount } = render(<DayMap map={skipped} today={today()} locale="vi" />);
    expect(screen.getByTestId("day-21").className).toContain("skip");
    unmount();
    const ms = map({
      current: 141,
      unit: 14,
      currentUnit: 14,
      days: [
        dayOf(141, {
          state: "current",
          kind: "milestone",
          milestone: 1,
          items: [{ key: "d141i1", kind: "milestone_check", title: "Kiểm tra mốc 1", minutes: 60, required: true, done: false }],
          done: 0,
          reached: false,
        }),
      ],
    });
    render(
      <DayMap
        map={ms}
        today={today({
          day: 141,
          next: 0,
          items: [
            {
              key: "d141i1",
              kind: "milestone_check",
              ref: "milestone:1",
              title: "Kiểm tra mốc 1",
              minutes: 60,
              required: true,
              done: false,
              href: "/ielts/plan/milestone/1?from=road&node=d141i1",
            },
          ],
        })}
        locale="vi"
      />,
    );
    expect(screen.getByText("Kiểm tra mốc 1", { selector: ".road-un-cap" })).toBeTruthy();
    expect(document.querySelector(".msdiv")!.textContent).toContain("Mốc 1 · Band 5.0");
    expect(document.querySelector(".rtoday")!.textContent).toContain("xong 1 bước là đạt");
  });
});

describe("DayMap · learn ahead (Q35)", () => {
  it("shows the standing against the plan in the top bar and links it to the pace screen", () => {
    const { rerender } = render(<DayMap map={map()} today={today()} locale="vi" />);
    expect(screen.getByTestId("pace-chip").textContent).toBe("Đúng tiến độ");
    rerender(<DayMap map={map({ pace: { ...map().pace, kind: "ahead", days: 3 } })} today={today()} locale="vi" />);
    expect(screen.getByTestId("pace-chip").textContent).toBe("Đi trước 3 ngày");
    expect(screen.getByTestId("pace-chip").getAttribute("href")).toBe("/ielts/plan/pace");
  });

  it("offers 'Thi vượt chặng' on the unit being learned only, with its size", () => {
    render(<DayMap map={map()} today={today()} locale="vi" />);
    expect(screen.getByTestId("exam-open").getAttribute("href")).toBe("/ielts/plan/exam?unit=4");
    expect(document.querySelector(".r7-exb small")!.textContent).toBe("20 câu · 10 phút · đạt ≥ 80% là qua cả chặng");
    fireEvent.click(screen.getByTestId("unit-banner"));
    fireEvent.click(document.querySelector('[data-unit="2"]')!);
    expect(screen.queryByTestId("exam-open")).toBeNull();
  });

  it("marks a unit passed by exam with its own colour and no exam button", () => {
    const units = Array.from({ length: 36 }, (_, i) => unitOf(i + 1, i + 1 === 4 ? { mastered: true } : {}));
    render(<DayMap map={map({ units })} today={today()} locale="vi" />);
    expect(screen.queryByTestId("exam-open")).toBeNull();
    expect(screen.getByTestId("exam-mastered").textContent).toContain("Đã thi vượt chặng này");
  });
});
