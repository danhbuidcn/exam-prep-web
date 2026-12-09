import { AppError } from "@exam-prep/shared";
import { describe, expect, it, vi } from "vitest";

let apiFailure: unknown;
vi.mock("@/shared/server", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  callApi: async () => {
    throw apiFailure;
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const { startOwnAudioAction } = await import("./shadowing-actions");

describe("own audio upload failures", () => {
  it("reports the own lessons limit", async () => {
    apiFailure = new AppError("own_lessons_limit", { max: 20 });
    expect(await startOwnAudioAction("audio/webm", 10)).toEqual({ ok: false, reason: "limit" });
  });

  it("reports invalid input", async () => {
    apiFailure = new AppError("validation_error");
    expect(await startOwnAudioAction("audio/webm", 10)).toEqual({ ok: false, reason: "invalid" });
  });

  it("reports other failures as a generic error", async () => {
    apiFailure = new AppError("internal");
    expect(await startOwnAudioAction("audio/webm", 10)).toEqual({ ok: false, reason: "error" });
  });
});
