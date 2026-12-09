import { describe, expect, it, jest } from "@jest/globals";
import { initialDraft, type Draft } from "@exam-prep/shared";

import { submitSurvey } from "@/features/onboarding/submit";

const today = "2026-11-06";
const full: Draft = {
  ...initialDraft("Lan"),
  purpose: "study",
  ielts_module: "unsure",
  exam_experience: "first",
  difficulties: ["writing"],
  no_exam_date: true,
};

describe("submitSurvey", () => {
  it('posts the payload with skill targets; "unsure" is saved as academic', async () => {
    const post = jest.fn(async (_p: string, _b: unknown) => ({}));
    expect(await submitSurvey(post, full, today)).toEqual({ ok: true });
    expect(post).toHaveBeenCalledWith(
      "/me/onboarding",
      expect.objectContaining({ ielts_module: "academic", target_l: 7.5, target_w: 6.5, exam_date: null }),
    );
  });
  it("returns a validation code and does not post when an answer is wrong", async () => {
    const post = jest.fn(async (_p: string, _b: unknown) => ({}));
    const r = await submitSurvey(post, { ...full, no_exam_date: false, exam_date: "2020-01-01" }, today);
    expect(r).toEqual({ ok: false, code: "errExamDatePast" });
    expect(post).not.toHaveBeenCalled();
  });
  it("reports a failed call without a code", async () => {
    const post = jest.fn(async (_p: string, _b: unknown) => {
      throw new Error("net");
    });
    expect(await submitSurvey(post, full, today)).toEqual({ ok: false });
  });
});
