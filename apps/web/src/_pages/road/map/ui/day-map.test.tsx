import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROAD_DAY_JUST_KEY, ROAD_JUST_KEY, ROAD_MILESTONE_KEY } from "@/entities/learning-road";
import { DayMap } from "./day-map";
import { dayOf, map, today } from "./day-map.fixtures";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock("sonner", () => ({ toast: toastMock }));

const actions = vi.hoisted(() => ({ loadRoadMapUnitAction: vi.fn() }));

vi.mock("@/entities/learning-road", async (importOriginal) => ({ ...(await importOriginal<object>()), ...actions }));

vi.mock("@/entities/learning-road/ui/road.css", () => ({}));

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

  it("an unfinished extra item in a done day opens its lesson", () => {
    const d36 = dayOf(36);
    d36.items[2] = { ...d36.items[2], done: false, href: "/ielts/grammar/x?from=road&node=d36i3" };
    render(<DayMap map={map({ days: [d36, dayOf(37)] })} today={today()} locale="vi" />);
    fireEvent.click(screen.getByTestId("day-36"));
    const links = [...document.querySelectorAll(".upop a.btn")];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/ielts/grammar/x?from=road&node=d36i3"]);
  });

  it("a done item with a lesson link stays marked done and opens that lesson", () => {
    const d36 = dayOf(36);
    d36.items[0] = { ...d36.items[0], href: "/ielts/grammar/x?from=road&node=d36i1" };
    render(<DayMap map={map({ days: [d36, dayOf(37)] })} today={today()} locale="vi" />);
    fireEvent.click(screen.getByTestId("day-36"));
    const links = [...document.querySelectorAll(".upop a")];
    expect(links.map((a) => [a.getAttribute("href"), a.textContent])).toEqual([["/ielts/grammar/x?from=road&node=d36i1", "Xong"]]);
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

  it("shows once the step finished on a result screen and the milestone just graded", async () => {
    const step = { no: 3, index: 3, type: "learn", retryOf: null, milestone: null };
    sessionStorage.setItem(
      ROAD_JUST_KEY,
      JSON.stringify({
        step,
        stepComplete: true,
        opened: { ...step, no: 4, index: 4 },
        firstToday: false,
        streak: 1,
        stepDone: 4,
        stepTotal: 4,
        itemTitle: "x",
      }),
    );
    sessionStorage.setItem(
      ROAD_MILESTONE_KEY,
      JSON.stringify({ m: 1, passed: true, band: 5, focus: { skills: [], words: false }, nextUnit: 13 }),
    );
    render(<DayMap map={map()} today={today()} locale="vi" />);
    await act(async () => {});
    expect(toastMock).toHaveBeenCalledWith("Đạt Mốc 1 · Band 5.0", { description: "Đã mở Mốc 2 · Chặng 13" });
    expect(toastMock).toHaveBeenCalledWith("Xong Bước 3", { description: "Đã mở Bước 4" });
    expect(sessionStorage.getItem(ROAD_JUST_KEY)).toBeNull();
    expect(sessionStorage.getItem(ROAD_MILESTONE_KEY)).toBeNull();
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
