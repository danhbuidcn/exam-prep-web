import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { isRoadNode, roadNodeOf, withRoadNode } from "../model/road-node";

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
const actions = vi.hoisted(() => ({ markRoadDoneAction: vi.fn() }));
vi.mock("../api/road-actions", () => actions);
vi.mock("./road.css", () => ({}));

import { RoadFinish } from "./road-finish";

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

describe("RoadFinish", () => {
  const ref = (no: number) => ({ no, index: no, type: "learn", retryOf: null, milestone: null });
  const result = {
    key: "u1s2i3",
    step: ref(2),
    stepDone: 3,
    stepTotal: 3,
    stepComplete: true,
    opened: ref(3),
    unitComplete: false,
    firstToday: true,
    alreadyDone: false,
    streak: 4,
    titleKind: "dictation",
  };

  it("saves the item once, reports the step and links back to the road", async () => {
    actions.markRoadDoneAction.mockResolvedValue({ ok: true, result });
    render(<RoadFinish node="u1s2i3" locale="vi" title="Chính tả" />);
    await waitFor(() => expect(screen.getByText("Xong Bước 2 · mở Bước 3")).toBeTruthy());
    expect(screen.getByText("Đạt hôm nay · 4 ngày liên tiếp")).toBeTruthy();
    expect(screen.getByTestId("road-back").getAttribute("href")).toBe("/ielts/plan");
    expect(actions.markRoadDoneAction).toHaveBeenCalledTimes(1);
    expect(JSON.parse(sessionStorage.getItem("road:just")!)).toMatchObject({
      step: { no: 2 },
      stepComplete: true,
      opened: { no: 3 },
      itemTitle: "Chính tả",
    });
  });

  it("offers a retry when saving fails", async () => {
    actions.markRoadDoneAction
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, result: { ...result, stepComplete: false, stepDone: 1, firstToday: false, opened: null } });
    render(<RoadFinish node="u1s2i3" locale="vi" title="Chính tả" />);
    const retry = await screen.findByRole("button", { name: /Chưa lưu được tiến độ/ });
    await act(async () => fireEvent.click(retry));
    await waitFor(() => expect(screen.getByText("Bước 2 · 1/3 mục")).toBeTruthy());
  });
});
