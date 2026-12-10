import { describe, expect, it } from "vitest";
import { readBandInput, readPlacement, readPlanProfile } from "./application/learner-profile";
import { readExamBands } from "./application/learner-stats";
import type { PlanPorts } from "./application/plan-ports";
import type { PlanStore } from "./domain/plan-repository";

const ielts = {
  module: "general",
  target_overall: 7,
  target_r: null,
  target_l: 7.5,
  target_w: null,
  target_s: null,
  current_band: 5,
  exam_date: null,
  minutes_per_day: 60,
  days_per_week: 5,
  plan_start_date: null,
  milestone_ext: null,
  road_start_unit: null,
  road_start_day: null,
  road_pace: null,
};

function memoryPorts(): PlanPorts {
  const store = {
    profileRows: async () => ({ profile: { display_name: "An", onboarded_at: null }, timezone: "Asia/Ho_Chi_Minh", ielts }),
    gradedAttempts: async () => [{ id: "a1", skill: "reading", band: 6, submitted_at: "2026-12-09T00:00:00Z", mode: "practice" }],
    placementAttempts: async () => [
      { skill: "listening", band: 5.5, submitted_at: "2026-12-01T00:00:00Z" },
      { skill: "reading", band: 5, submitted_at: "2026-12-01T00:00:00Z" },
    ],
    examBands: async () => [[6, 7], [], [5.5]],
  } as Partial<PlanStore> as PlanStore;
  return { store, recentTests: async () => [], userId: "u1", now: () => new Date("2026-12-10T00:00:00Z") };
}

describe("study plan learner data", () => {
  it("fills skill targets from the overall target and keeps defaults for the road", async () => {
    const profile = await readPlanProfile(memoryPorts());
    expect(profile).toMatchObject({ module: "general", targets: { r: 7, l: 7.5, w: 7, s: 7 }, roadPace: 12, milestoneExt: [0, 0, 0, 0] });
  });

  it("combines graded attempts, the placement test and the profile band", async () => {
    const ports = memoryPorts();
    expect(await readPlacement(ports)).toMatchObject({ reading: 5, listening: 5.5, overall: 5.5 });
    const { input, gradedCount } = await readBandInput(ports, await readPlanProfile(ports));
    expect(input).toEqual({ graded: { r: [6], l: [], w: [], s: [] }, diagnostic: { r: 5, l: 5.5 }, profileBand: 5 });
    expect(gradedCount).toEqual({ r: 1, l: 0, w: 0, s: 0 });
  });

  it("averages each finished exam and skips exams without bands", async () => {
    expect(await readExamBands(memoryPorts(), "2026-12-01", "2026-12-10")).toEqual([6.5, 5.5]);
  });
});
