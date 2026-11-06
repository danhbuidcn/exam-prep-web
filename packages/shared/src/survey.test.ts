import { describe, expect, it } from "vitest";
import { makeProfileUpdateSchema } from "./profile";
import { makeSurveySchema, skillTargets, toOnboardingPayload } from "./survey";
import { studyPlan } from "./study-plan";

const TODAY = "2026-11-06";
const survey = makeSurveySchema(TODAY);
const valid = {
  display_name: "An",
  purpose: "study",
  ielts_module: "academic",
  exam_experience: "first",
  current_band: null,
  target_overall: 7.0,
  difficulties: ["writing"],
  exam_date: null,
  minutes_per_day: 120,
  reminder_time: "20:00",
};
const firstError = (patch: object) => {
  const r = survey.safeParse({ ...valid, ...patch });
  return r.success ? null : r.error.issues[0].message;
};

describe("survey (F7)", () => {
  it("accepts a full answer set", () => expect(survey.safeParse(valid).success).toBe(true));
  it("needs a name", () => expect(firstError({ display_name: "  " })).toBe("errNameRequired"));
  it("needs purpose, module and experience", () => {
    expect(firstError({ purpose: undefined })).toBe("errChoiceRequired");
    expect(firstError({ ielts_module: "x" })).toBe("errChoiceRequired");
    expect(firstError({ exam_experience: undefined })).toBe("errChoiceRequired");
  });
  it("current band is optional", () => {
    expect(firstError({ current_band: null })).toBeNull();
    expect(firstError({ current_band: 5.5 })).toBeNull();
    expect(firstError({ current_band: 5.3 })).toBe("errBandStep");
  });
  it("target is 5.5-9.0 in steps of 0.5", () => {
    expect(firstError({ target_overall: 5.0 })).toBe("errBandRange");
    expect(firstError({ target_overall: 9.5 })).toBe("errBandRange");
    expect(firstError({ target_overall: 6.7 })).toBe("errBandStep");
    expect(firstError({ target_overall: 5.5 })).toBeNull();
  });
  it("needs at least one difficulty", () => expect(firstError({ difficulties: [] })).toBe("errChoiceRequired"));
  it("exam date: none, today and later are fine; past is not", () => {
    expect(firstError({ exam_date: "2026-11-06" })).toBeNull();
    expect(firstError({ exam_date: "2026-11-05" })).toBe("errExamDatePast");
  });
  it("minutes per day 15-240", () => {
    expect(firstError({ minutes_per_day: 14 })).toBe("errMinutesRange");
    expect(firstError({ minutes_per_day: 241 })).toBe("errMinutesRange");
    expect(firstError({ minutes_per_day: 15 })).toBeNull();
  });
  it.each(["07:59", "22:01", "8:00", "abc", "", "20:0"])("rejects reminder %s", (t) =>
    expect(firstError({ reminder_time: t })).toBe("errReminderRange"));
  it.each(["08:00", "22:00", "20:30"])("accepts reminder %s", (t) => expect(firstError({ reminder_time: t })).toBeNull());
});

describe("skill targets and payload", () => {
  it("L/R +0.5, W/S -0.5", () => {
    expect(skillTargets(7)).toEqual({ target_l: 7.5, target_r: 7.5, target_w: 6.5, target_s: 6.5 });
  });
  it("clamps at 9.0", () => expect(skillTargets(9).target_l).toBe(9));
  it("builds a payload the profile schema accepts", () => {
    const payload = toOnboardingPayload(survey.parse(valid));
    expect(makeProfileUpdateSchema(TODAY).safeParse(payload).success).toBe(true);
    expect(payload.target_w).toBe(6.5);
  });
});

describe("settings rules (F2)", () => {
  const s = makeProfileUpdateSchema(TODAY);
  const err = (patch: object) => {
    const r = s.safeParse(patch);
    return r.success ? null : r.error.issues[0].message;
  };
  it("days per week 3-7", () => {
    expect(err({ days_per_week: 2 })).toBe("errDaysRange");
    expect(err({ days_per_week: 8 })).toBe("errDaysRange");
    expect(err({ days_per_week: 3 })).toBeNull();
  });
  it("reminder 08:00-22:00 incl. DB format", () => {
    expect(err({ reminder_time: "07:00" })).toBe("errReminderRange");
    expect(err({ reminder_time: "22:00:00" })).toBeNull();
    expect(err({ reminder_time: null })).toBeNull();
  });
  it("skill bands 4.0-9.0 step 0.5", () => {
    expect(err({ target_w: 6.3 })).toBe("errBandStep");
    expect(err({ target_s: 3.5 })).toBe("errBandRange");
  });
  it("toeic target range message", () => expect(err({ toeic_target: 5 })).toBe("errToeicRange"));
});

describe("studyPlan (survey step 9)", () => {
  const base = { minutesPerDay: 60, daysPerWeek: 7, targetBand: 7, today: TODAY };
  it("hours per week = minutes × days ÷ 60", () => {
    expect(studyPlan({ ...base, currentBand: 6, examDate: null }).hoursPerWeek).toBe(7);
    expect(studyPlan({ ...base, minutesPerDay: 90, daysPerWeek: 5, currentBand: 6, examDate: null }).hoursPerWeek).toBe(7.5);
  });
  it("no current band → counts from 3.0", () => {
    const p = studyPlan({ ...base, currentBand: null, examDate: null });
    expect(p.bandsToGain).toBe(4);
    expect(p.hoursNeeded).toEqual({ min: 600, max: 1000 });
    expect(p.hoursAvailable).toBeNull();
    expect(p.veryAmbitious).toBe(false);
  });
  it("enough hours → not ambitious", () => {
    // 1 band = 150-250h; 52 weeks × 7h = 364h
    const p = studyPlan({ ...base, currentBand: 6, examDate: "2027-11-05" });
    expect(p.hoursNeeded).toEqual({ min: 150, max: 250 });
    expect(p.hoursAvailable).toBe(364);
    expect(p.veryAmbitious).toBe(false);
  });
  it("not enough hours → very ambitious", () => {
    // 4 weeks × 7h = 28h < 150h
    const p = studyPlan({ ...base, currentBand: 6, examDate: "2026-12-04" });
    expect(p.hoursAvailable).toBe(28);
    expect(p.veryAmbitious).toBe(true);
  });
  it("target at or below current → nothing to gain", () => {
    const p = studyPlan({ ...base, currentBand: 7.5, examDate: "2026-12-04" });
    expect(p.bandsToGain).toBe(0);
    expect(p.veryAmbitious).toBe(false);
  });
  it("exam today → 0 hours", () => expect(studyPlan({ ...base, currentBand: 6, examDate: TODAY }).hoursAvailable).toBe(0));
});
