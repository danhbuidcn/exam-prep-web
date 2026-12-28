import { beforeEach, describe, expect, it, vi } from "vitest";
import { callApi } from "@/shared/server";
import { PronunciationStepPage } from "./pronunciation-step-page";

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));
vi.mock("@/shared/server", () => ({ callApi: vi.fn(), failureStatus: vi.fn(), getProfile: async () => ({ locale: "vi" }) }));

const saved = { percent: 88 };

function serve(done: boolean) {
  vi.mocked(callApi).mockImplementation(async (_method, path) => {
    if (path.endsWith("/done")) return { done };
    if (path.endsWith("/result")) return saved;
    return { code: "s0-1" };
  });
}
const open = async (query: { from?: string; node?: string }) =>
  (await PronunciationStepPage({ params: Promise.resolve({ code: "s0-1" }), searchParams: Promise.resolve(query) })).props;

describe("passed pronunciation step reopened from the road", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gets the saved result when the road item is done", async () => {
    serve(true);
    expect((await open({ from: "road", node: "d1i1" })).prior).toEqual(saved);
  });

  // A saved result would mark the road item done without any practice.
  it.each([
    ["the road item is not done", false, { from: "road", node: "d1i1" }],
    ["opened outside the road", true, {}],
  ])("starts the lesson when %s", async (_name, done, query) => {
    serve(done);
    expect((await open(query)).prior).toBeNull();
  });
});
