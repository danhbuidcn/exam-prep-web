import { localDay } from "../../progress/streak";
import type { UserContext } from "../../user-context";
import { predictBands, type PredictedBands, type SkillCode } from "../band";
import { readBandInput, readPlanProfile, type PlanProfile } from "../data";
import { mondayOf, weekIndexOf } from "../dates";
import { milestonesFor, type Milestone } from "../milestones";
import { PRACTICE_SKILLS, type PlanKind } from "../week-template";
import { check } from "../../db/check";

export type PlanRow = { id: string; week_index: number; week_start: string; tier: string; milestone: number | null; focus_skill: string | null; is_extension: boolean };
export type ItemRow = {
  id: string;
  day: string;
  kind: string;
  skill: string | null;
  question_type: string | null;
  content_ref: string | null;
  content_parts: number[];
  content_title: string | null;
  minutes: number;
  optional: boolean;
  position: number;
  status: string;
  done_at: string | null;
};

export type PlanItemView = {
  id: string;
  day: string;
  kind: PlanKind;
  skill: SkillCode | null;
  minutes: number;
  optional: boolean;
  done: boolean;
  /** A required task of an earlier day this week, shown again today. */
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
  /** Predicted band of each skill (the "≈Band" of a task card). */
  bands: Record<SkillCode, number>;
};

export const ITEM_COLUMNS = "id, day, kind, skill, question_type, content_ref, content_parts, content_title, minutes, optional, position, status, done_at";
export const PLAN_COLUMNS = "id, week_index, week_start, tier, milestone, focus_skill, is_extension";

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

/** Focus skill: furthest from its target → fewer graded works → W, S, L, R. Near skill: closest to its target. */
export function focusSkills(bands: PredictedBands, targets: Record<SkillCode, number>, graded: Record<SkillCode, number>, among: SkillCode[] = PRACTICE_SKILLS) {
  const tieOrder: SkillCode[] = ["w", "s", "l", "r"];
  const gap = (s: SkillCode) => targets[s] - bands[s].band;
  const sorted = [...among].sort((a, b) => gap(b) - gap(a) || graded[a] - graded[b] || tieOrder.indexOf(a) - tieOrder.indexOf(b));
  return { focus: sorted[0], near: sorted.length > 1 ? sorted[sorted.length - 1] : null };
}

export type Learner = { profile: PlanProfile; today: string; bands: PredictedBands; graded: Record<SkillCode, number> };

export async function loadLearner(ctx: UserContext): Promise<Learner> {
  const profile = await readPlanProfile(ctx);
  const today = localDay(new Date(), profile.timezone);
  if (!profile.planStartDate) {
    // Week 1 is the week the plan is first opened (right after the survey for new learners).
    profile.planStartDate = mondayOf(today);
    check(await ctx.db.from("ielts_profiles").update({ plan_start_date: profile.planStartDate }).eq("user_id", ctx.userId).select("user_id"));
  }
  const { input, gradedCount } = await readBandInput(ctx, profile);
  return { profile, today, bands: predictBands(input), graded: gradedCount };
}
