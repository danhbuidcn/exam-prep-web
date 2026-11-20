import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RoadItem, RoadStep, RoadView } from "@exam-prep/core";
import { isRoadNode, roadNodeOf, withRoadNode } from "./road-node";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
const actions = vi.hoisted(() => ({ markRoadDoneAction: vi.fn(), loadRoadUnitAction: vi.fn(), skipDiagnosticAction: vi.fn() }));
vi.mock("./actions", () => actions);
vi.mock("./road.css", () => ({}));

import { RoadFinish } from "./road-finish";
import { RoadMap } from "./road-view";

const item = (id: string, over: Partial<RoadItem> = {}): RoadItem => ({ id, kind: "vocab_new", skill: null, title: null, minutes: 10, questionType: null, done: false, href: `/ielts/vocab/review?kind=new&from=road&node=${id}`, ...over });
const step = (no: number, state: RoadStep["state"], items: RoadItem[], type: RoadStep["type"] = "learn"): RoadStep => ({
  no,
  index: no,
  type,
  state,
  done: items.filter((i) => i.done).length,
  total: items.length,
  minutes: 30,
  items,
});

function fixture(): RoadView {
  const steps = [
    step(1, "done", [item("u1s1i1", { done: true }), item("u1s1i2", { done: true })]),
    step(2, "current", [item("u1s2i1", { done: true }), item("u1s2i2", { kind: "grammar" }), item("u1s2i3", { kind: "dictation" })]),
    step(3, "locked", [item("u1s3i1", { href: null }), item("u1s3i2", { href: null })]),
    ...Array.from({ length: 6 }, (_, i) => step(4 + i, "locked", [item(`u1s${4 + i}i1`, { href: null })])),
    step(10, "locked", [item("u1s10i1", { href: null })], "check"),
  ];
  const topics = ["family", "daily-life", "education"];
  return {
    header: {
      band: 3,
      estimated: true,
      target: 7,
      milestone: 1,
      milestoneBand: 5,
      unit: 1,
      units: 46,
      progress: 1,
      streak: 2,
      todayDone: 1,
      last7: [false, false, false, false, false, true, true],
      weekday: 3,
      bands: { r: 3, l: 3, w: 3, s: 3 },
      targets: { r: 7, l: 7, w: 7, s: 7 },
      name: "A",
    },
    units: Array.from({ length: 46 }, (_, i) => ({ index: i + 1, tier: i < 2 ? "pre" : "foundation", topic: topics[i % 3], state: i === 0 ? "current" : "future", stepsDone: i === 0 ? 1 : 0, grammar: null, questionType: null })),
    current: { index: 1, steps },
    milestones: [12, 28, 37, 46].map((unit, i) => ({ m: i + 1, band: [5, 6, 6.5, 7][i], unit, current: i === 0 })),
    diagnostic: false,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} })) as unknown as typeof window.matchMedia;
  window.scrollTo = vi.fn();
  sessionStorage.clear();
});

describe("road node parameter", () => {
  it("accepts only road item keys and the placement check", () => {
    expect(["u1s1i1", "u46s10i3", "diag"].every(isRoadNode)).toBe(true);
    expect(["", "u1s1", "u1s1i1/../x", "u100s1i1", "DIAG", 5, null].some(isRoadNode)).toBe(false);
  });
  it("is read only when the page was opened from the road", () => {
    expect(roadNodeOf({ from: "road", node: "u2s3i1" })).toBe("u2s3i1");
    expect(roadNodeOf({ node: "u2s3i1" })).toBeNull();
    expect(roadNodeOf({ from: "road", node: "evil" })).toBeNull();
    expect(roadNodeOf({ from: "road", node: ["u1s1i1", "x"] })).toBe("u1s1i1");
  });
  it("adds the parameters to a path with or without a query", () => {
    expect(withRoadNode("/a", "u1s1i1")).toBe("/a?from=road&node=u1s1i1");
    expect(withRoadNode("/a?x=1", "u1s1i1")).toBe("/a?x=1&from=road&node=u1s1i1");
    expect(withRoadNode("/a", null)).toBe("/a");
  });
});

describe("RoadMap", () => {
  it("shows the unit, one lit step and locked steps with accessible names", () => {
    render(<RoadMap road={fixture()} locale="vi" />);
    expect(screen.getByText("Gia đình & bạn bè")).toBeTruthy();
    expect(screen.getByTestId("step-2").getAttribute("aria-label")).toBe("Bước 2: 3 mục · bước hiện tại, 1/3 mục, bấm để chọn mục");
    expect(screen.getByTestId("step-3").getAttribute("aria-label")).toContain("đang khoá");
    expect(screen.getByTestId("step-10").getAttribute("aria-label")).toContain("Kiểm tra chặng");
    expect(screen.getByText("Tiếp tục")).toBeTruthy();
    expect(screen.getByTestId("road-today").textContent).toContain("Đạt hôm nay");
    expect(screen.getByTestId("road-streak").textContent).toBe("2");
  });

  it("a locked step only shows a toast", () => {
    render(<RoadMap road={fixture()} locale="vi" />);
    fireEvent.click(screen.getByTestId("step-3"));
    expect(toastMock).toHaveBeenCalledWith("Xong Bước 2 để mở", { description: "Còn 2 mục" });
    expect(document.querySelector(".upop")).toBeNull();
  });

  it("an open step shows its items under the button; Esc closes it", () => {
    render(<RoadMap road={fixture()} locale="vi" />);
    fireEvent.click(screen.getByTestId("step-2"));
    const pop = document.querySelector(".upop")!;
    expect(pop.querySelectorAll("[data-testid=road-item]")).toHaveLength(3);
    // The first open item is the suggestion, with a deep link that carries the road parameters.
    const suggested = pop.querySelector(".rwi.lit a")!;
    expect(suggested.getAttribute("href")).toBe("/ielts/vocab/review?kind=new&from=road&node=u1s2i2");
    expect(pop.querySelector(".rwi.ok a")?.textContent).toBe("Làm lại");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.querySelector(".upop")).toBeNull();
  });

  it("the unit list changes unit and loads its steps once", async () => {
    actions.loadRoadUnitAction.mockResolvedValue([step(21, "locked", [item("u3s1i1", { href: null })])]);
    render(<RoadMap road={fixture()} locale="vi" />);
    fireEvent.click(screen.getByTestId("unit-banner"));
    fireEvent.click(document.querySelector("[data-unit='3']")!);
    await waitFor(() => expect(screen.getByTestId("step-21").getAttribute("data-state")).toBe("locked"));
    expect(actions.loadRoadUnitAction).toHaveBeenCalledWith(3);
    expect(screen.getByText("Giáo dục")).toBeTruthy();
  });

  it("says what happened when coming back from a screen", async () => {
    sessionStorage.setItem("road:just", JSON.stringify({ stepNo: 2, stepComplete: true, openedStepNo: 3, openedStepType: "learn", firstToday: false, streak: 2, stepDone: 3, stepTotal: 3, itemTitle: "Ngữ pháp" }));
    render(<RoadMap road={fixture()} locale="vi" />);
    await waitFor(() => expect(toastMock).toHaveBeenCalledWith("Xong Bước 2", { description: "Đã mở Bước 3" }));
    expect(sessionStorage.getItem("road:just")).toBeNull();
  });
});

describe("RoadFinish", () => {
  const result = { key: "u1s2i3", stepNo: 2, stepType: "learn", stepDone: 3, stepTotal: 3, stepComplete: true, openedStepNo: 3, openedStepType: "learn", unitComplete: false, firstToday: true, alreadyDone: false, streak: 4, titleKind: "dictation" };

  it("saves the item once, reports the step and links back to the road", async () => {
    actions.markRoadDoneAction.mockResolvedValue({ ok: true, result });
    render(<RoadFinish node="u1s2i3" locale="vi" title="Chính tả" />);
    await waitFor(() => expect(screen.getByText("Xong Bước 2 · mở Bước 3")).toBeTruthy());
    expect(screen.getByText("Đạt hôm nay · 4 ngày liên tiếp")).toBeTruthy();
    expect(screen.getByTestId("road-back").getAttribute("href")).toBe("/ielts/plan");
    expect(actions.markRoadDoneAction).toHaveBeenCalledTimes(1);
    expect(JSON.parse(sessionStorage.getItem("road:just")!)).toMatchObject({ stepNo: 2, stepComplete: true, openedStepNo: 3, itemTitle: "Chính tả" });
  });

  it("offers a retry when saving fails", async () => {
    actions.markRoadDoneAction.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, result: { ...result, stepComplete: false, stepDone: 1, firstToday: false, openedStepNo: null } });
    render(<RoadFinish node="u1s2i3" locale="vi" title="Chính tả" />);
    const retry = await screen.findByRole("button", { name: /Chưa lưu được tiến độ/ });
    await act(async () => fireEvent.click(retry));
    await waitFor(() => expect(screen.getByText("Bước 2 · 1/3 mục")).toBeTruthy());
  });
});
