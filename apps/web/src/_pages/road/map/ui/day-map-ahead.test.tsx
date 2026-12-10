import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DayMap } from "./day-map";
import { unitOf, map, today } from "./day-map.fixtures";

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
