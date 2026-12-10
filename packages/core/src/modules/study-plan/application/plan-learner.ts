import { localDay } from "../../study";
import type { ItemRow } from "../domain/plan-repository";
import type { PlanPorts } from "./plan-ports";

export type { ItemRow, PlanRow } from "../domain/plan-repository";
import { predictBands, type PredictedBands, type SkillCode } from "../domain/band";
import { readBandInput, readPlanProfile, type PlanProfile } from "./learner-data";
import { mondayOf, weekIndexOf } from "../domain/dates";
import { milestonesFor, type Milestone } from "../domain/milestones";
import { PRACTICE_SKILLS, type PlanKind } from "../domain/week-template";

export type PlanItemView = {
  id: string;
  day: string;
  kind: PlanKind;
  skill: SkillCode | null;
  minutes: number;
  optional: boolean;
  done: boolean;
  makeup: boolean;
  questionType: string | null;
  contentRef: string | null;
  contentParts: number[];
  contentTitle: string | null;
};

export type TodayPlan = {
  day: string;
  weekIndex: number;
  focusSkill: SkillCode | null;
  rest: boolean;
  required: PlanItemView[];
  optional: PlanItemView[];
  makeup: PlanItemView[];
  doneCount: number;
  totalCount: number;
  requiredMinutes: number;
  bands: Record<SkillCode, number>;
};

export const toView = (row: ItemRow, makeup = false): PlanItemView => ({
  id: row.id,
  day: row.day,
  kind: row.kind as PlanKind,
  skill: row.skill as SkillCode | null,
  minutes: row.minutes,
  optional: row.optional,
  done: row.status === "done",
  makeup,
  questionType: row.question_type,
  contentRef: row.content_ref,
  contentParts: row.content_parts ?? [],
  contentTitle: row.content_title,
});

export function routeOf(profile: PlanProfile, extensions = profile.milestoneExt): Milestone[] {
  const start = profile.planStartDate!;
  const weeksToExam = profile.examDate ? weekIndexOf(start, profile.examDate) : null;
  return milestonesFor({ targetOverall: profile.targetOverall, weeksToExam, extensions });
}

export function focusSkills(
  bands: PredictedBands,
  targets: Record<SkillCode, number>,
  graded: Record<SkillCode, number>,
  among: SkillCode[] = PRACTICE_SKILLS,
) {
  const tieOrder: SkillCode[] = ["w", "s", "l", "r"];
  const gap = (s: SkillCode) => targets[s] - bands[s].band;
  const sorted = [...among].sort((a, b) => gap(b) - gap(a) || graded[a] - graded[b] || tieOrder.indexOf(a) - tieOrder.indexOf(b));
  return { focus: sorted[0], near: sorted.length > 1 ? sorted[sorted.length - 1] : null };
}

export type Learner = { profile: PlanProfile; today: string; bands: PredictedBands; graded: Record<SkillCode, number> };

export async function loadLearner(ports: PlanPorts): Promise<Learner> {
  const profile = await readPlanProfile(ports);
  const today = localDay(new Date(), profile.timezone);
  if (!profile.planStartDate) {
    profile.planStartDate = mondayOf(today);
    await ports.store.saveProfile(ports.userId, { plan_start_date: profile.planStartDate });
  }
  const { input, gradedCount } = await readBandInput(ports, profile);
  return { profile, today, bands: predictBands(input), graded: gradedCount };
}
