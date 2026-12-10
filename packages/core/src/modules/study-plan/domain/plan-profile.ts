import { roundOverall, type BandInput, type SkillCode } from "./band";

export type PlanProfile = {
  name: string | null;
  module: "academic" | "general";
  targetOverall: number;
  targets: Record<SkillCode, number>;
  currentBand: number | null;
  examDate: string | null;
  minutesPerDay: number;
  daysPerWeek: number;
  timezone: string;
  planStartDate: string | null;
  milestoneExt: number[];
  onboardedAt: string | null;
  roadStartUnit: number | null;
  roadStartDay: number | null;
  roadPace: number;
};

export type IeltsProfileRow = {
  module: string | null;
  target_overall: number | null;
  target_r: number | null;
  target_l: number | null;
  target_w: number | null;
  target_s: number | null;
  current_band: number | null;
  exam_date: string | null;
  minutes_per_day: number;
  days_per_week: number;
  plan_start_date: string | null;
  milestone_ext: number[] | null;
  road_start_unit: number | null;
  road_start_day: number | null;
  road_pace: number | null;
};

export type ProfileRows = {
  profile: { display_name: string | null; onboarded_at: string | null };
  timezone: string;
  ielts: IeltsProfileRow;
};

export type GradedPoint = { skill: SkillCode; band: number; at: string; attemptId: string; mode: string };
export type GradedAttempt = { id: string; skill: string | null; band: number | null; submitted_at: string | null; mode: string };
export type PlacementAttempt = { skill: string | null; band: number | null; submitted_at: string | null };
export type PlacementResult = { reading: number | null; listening: number | null; overall: number | null; at: string };

const DEFAULT_TARGET = 7;
const DEFAULT_ROAD_PACE = 12;
const NO_EXTENSIONS = [0, 0, 0, 0];

export const SKILL_CODE: Record<string, SkillCode> = { reading: "r", listening: "l" };

export function planProfileOf({ profile, timezone, ielts }: ProfileRows): PlanProfile {
  const target = Number(ielts.target_overall ?? DEFAULT_TARGET);
  const skillTarget = (value: number | null) => (value == null ? target : Number(value));
  return {
    name: profile.display_name,
    module: ielts.module === "general" ? "general" : "academic",
    targetOverall: target,
    targets: {
      r: skillTarget(ielts.target_r),
      l: skillTarget(ielts.target_l),
      w: skillTarget(ielts.target_w),
      s: skillTarget(ielts.target_s),
    },
    currentBand: ielts.current_band == null ? null : Number(ielts.current_band),
    examDate: ielts.exam_date,
    minutesPerDay: ielts.minutes_per_day,
    daysPerWeek: ielts.days_per_week,
    timezone,
    planStartDate: ielts.plan_start_date,
    milestoneExt: ielts.milestone_ext?.length === NO_EXTENSIONS.length ? ielts.milestone_ext : NO_EXTENSIONS,
    onboardedAt: profile.onboarded_at,
    roadStartUnit: ielts.road_start_unit ?? null,
    roadStartDay: ielts.road_start_day ?? null,
    roadPace: ielts.road_pace ?? DEFAULT_ROAD_PACE,
  };
}

export const gradedPointOf = (row: GradedAttempt): GradedPoint => ({
  skill: SKILL_CODE[row.skill!],
  band: Number(row.band),
  at: row.submitted_at!,
  attemptId: row.id,
  mode: row.mode,
});

export function placementOf(list: PlacementAttempt[]): PlacementResult | null {
  if (!list.length) return null;
  const latest = (skill: string) => list.find((row) => row.skill === skill && row.band != null);
  const reading = latest("reading")?.band ?? null;
  const listening = latest("listening")?.band ?? null;
  const r = reading == null ? null : Number(reading);
  const l = listening == null ? null : Number(listening);
  return { reading: r, listening: l, overall: r == null ? l : l == null ? r : roundOverall((r + l) / 2), at: list[0].submitted_at! };
}

export function bandInputOf(
  graded: GradedPoint[],
  placement: PlacementResult | null,
  profile: PlanProfile,
): { input: BandInput; gradedCount: Record<SkillCode, number> } {
  const bySkill: Record<SkillCode, number[]> = { r: [], l: [], w: [], s: [] };
  for (const point of graded) bySkill[point.skill].push(point.band);
  return {
    input: {
      graded: bySkill,
      diagnostic: {
        ...(placement?.reading != null ? { r: placement.reading } : {}),
        ...(placement?.listening != null ? { l: placement.listening } : {}),
      },
      profileBand: profile.currentBand,
    },
    gradedCount: { r: bySkill.r.length, l: bySkill.l.length, w: 0, s: 0 },
  };
}
