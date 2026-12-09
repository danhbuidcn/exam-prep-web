import { describe, expect, it } from "vitest";
import { initialDraft, planFor, stepIsValid, toAnswers } from "./onboarding-steps";

const today = "2026-11-06";

describe("stepIsValid", () => {
  it("needs an answer on the choice steps", () => {
    const d = initialDraft("");
    expect(stepIsValid(1, d, today)).toBe(false);
    expect(stepIsValid(1, { ...d, display_name: "Lan" }, today)).toBe(true);
    expect(stepIsValid(2, d, today)).toBe(false);
    expect(stepIsValid(6, d, today)).toBe(false);
    expect(stepIsValid(6, { ...d, difficulties: ["time"] }, today)).toBe(true);
  });

  it("accepts a future exam date or 'no date yet', rejects a past date", () => {
    const d = initialDraft("Lan");
    expect(stepIsValid(7, d, today)).toBe(false);
    expect(stepIsValid(7, { ...d, exam_date: "2026-11-05" }, today)).toBe(false);
    expect(stepIsValid(7, { ...d, exam_date: "2026-12-01" }, today)).toBe(true);
    expect(stepIsValid(7, { ...d, no_exam_date: true }, today)).toBe(true);
  });

  it("locks 'Finish' on a reminder outside 08:00-22:00 or badly typed", () => {
    const d = initialDraft("Lan");
    for (const bad of ["07:59", "22:01", "2000", "ab:cd", ""]) expect(stepIsValid(10, { ...d, reminder_time: bad }, today)).toBe(false);
    for (const ok of ["08:00", "20:00", "22:00"]) expect(stepIsValid(10, { ...d, reminder_time: ok }, today)).toBe(true);
  });
});

describe("toAnswers", () => {
  it("stores 'unsure' as academic and drops the band for a first-time taker", () => {
    const d = { ...initialDraft(" Lan "), ielts_module: "unsure" as const, exam_experience: "first" as const, current_band: 5 };
    const a = toAnswers(d);
    expect(a).toMatchObject({ display_name: "Lan", ielts_module: "academic", current_band: null, exam_date: null });
  });
});

describe("planFor", () => {
  it("warns when the hours until the exam fall short", () => {
    const d = {
      ...initialDraft("Lan"),
      exam_experience: "mock" as const,
      current_band: 5.5,
      target_overall: 7.5,
      exam_date: "2026-12-06",
      minutes_per_day: 60,
    };
    expect(planFor(d, 6, today).veryAmbitious).toBe(true);
  });

  it("does not warn without an exam date", () => {
    expect(planFor(initialDraft("Lan"), 6, today).veryAmbitious).toBe(false);
  });
});
