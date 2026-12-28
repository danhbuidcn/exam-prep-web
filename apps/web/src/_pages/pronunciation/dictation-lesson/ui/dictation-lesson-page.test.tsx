import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { learningApiAction } from "@/shared/api";
import { callApi } from "@/shared/server";
import { DictationLessonPage } from "./dictation-lesson-page";

vi.mock("next/navigation", () => ({ notFound: vi.fn(), useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/shared/api", () => ({ learningApiAction: vi.fn() }));
vi.mock("@/shared/server", () => ({ callApi: vi.fn(), failureStatus: vi.fn(), getProfile: async () => ({ locale: "vi" }) }));
vi.mock("@/entities/learning-road", async (actual) => ({
  ...(await actual<typeof import("@/entities/learning-road")>()),
  RoadFinish: () => null,
}));

const id = "00000000-0000-0000-0000-000000000001";
const lesson = {
  id,
  title: "Lesson",
  titleVi: null,
  sentences: [{ audioUrl: null, boxes: 1, pieces: [{ lead: "", trail: "", word: 0, length: 3, shown: null }] }],
  attempt: null,
  nextId: null,
  lastDoneId: "done-1",
};
const summary = { accuracy: 75, hints: 2, xp: 9, wrongWords: [] };

function serve(done: boolean) {
  vi.mocked(callApi).mockImplementation(async (_method, path) => {
    if (path.endsWith("/done")) return { done };
    if (path === "/ielts/dictation/attempts/done-1/summary") return summary;
    return lesson;
  });
}
const open = async (query: { from?: string; node?: string }) =>
  render(await DictationLessonPage({ params: Promise.resolve({ id }), searchParams: Promise.resolve(query) }));

describe("dictation lesson reopened from the road", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the saved result of a done item until the learner asks to redo", async () => {
    serve(true);
    await open({ from: "road", node: "d1i1" });
    expect(screen.getByText("75%")).toBeTruthy();
    expect(learningApiAction).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Làm lại" }));
    expect(screen.queryByText("75%")).toBeNull();
    expect(screen.getByRole("textbox")).toBeTruthy();
  });

  it.each([
    ["the road item is not done", false, { from: "road", node: "d1i1" }],
    ["opened outside the road", true, {}],
  ])("starts the lesson when %s", async (_name, done, query) => {
    serve(done);
    await open(query);
    expect(screen.queryByText("75%")).toBeNull();
    expect(screen.getByRole("textbox")).toBeTruthy();
  });
});
