import { describe, expect, it } from "vitest";
import type { Profile } from "@exam-prep/shared";
import { addDays, draftFromProfile, validateSettings } from "./settings";

const today = "2026-11-06";
const profile = {
  target_overall: 7, target_l: 7.5, target_r: 7.5, target_w: 6.5, target_s: 6.5, ielts_module: "academic",
  exam_date: null, toeic_target: 800, toeic_exam_date: null, minutes_per_day: 90, days_per_week: 6,
  timezone: "Asia/Ho_Chi_Minh", reminder_time: "20:00:00",
} as unknown as Profile;
const draft = draftFromProfile(profile);

describe("validateSettings", () => {
  it("accepts a normal profile", () => {
    expect(draft.reminder_time).toBe("20:00");
    expect(validateSettings(draft, today)).toEqual({});
  });

  it("flags each bad field with its own code", () => {
    const errors = validateSettings(
      { ...draft, minutes_per_day: "10", days_per_week: "2", toeic_target: "5", reminder_time: "07:00", exam_date: "2026-11-05", toeic_exam_date: "2026-01-01" },
      today,
    );
    expect(errors).toEqual({
      minutes_per_day: "errMinutesRange",
      days_per_week: "errDaysRange",
      toeic_target: "errToeicRange",
      reminder_time: "errReminderRange",
      exam_date: "errExamDatePast",
      toeic_exam_date: "errExamDatePast",
    });
  });

  it("treats an empty minutes box as out of range, and empty dates as 'not set'", () => {
    expect(validateSettings({ ...draft, minutes_per_day: "" }, today)).toEqual({ minutes_per_day: "errMinutesRange" });
    expect(validateSettings({ ...draft, exam_date: "", toeic_exam_date: "" }, today)).toEqual({});
  });

  it("accepts the edges: 15 and 240 minutes, 08:00 and 22:00", () => {
    for (const minutes_per_day of ["15", "240"]) expect(validateSettings({ ...draft, minutes_per_day }, today)).toEqual({});
    for (const reminder_time of ["08:00", "22:00"]) expect(validateSettings({ ...draft, reminder_time }, today)).toEqual({});
  });
});

describe("addDays", () => {
  it("adds days across month and year ends", () => {
    expect(addDays("2026-11-06", 1)).toBe("2026-11-07");
    expect(addDays("2026-11-06", 30)).toBe("2026-12-06");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
