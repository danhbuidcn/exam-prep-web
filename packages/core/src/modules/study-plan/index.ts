import type { UserContext } from "../../platform/user-context";
import { readHistory } from "../mock-test";
import * as dashboard from "./application/dashboard";
import * as diagnostic from "./application/diagnostic";
import * as profile from "./application/learner-profile";
import * as learnerStats from "./application/learner-stats";
import type { PlanPorts } from "./application/plan-ports";
import * as today from "./application/plan-today";
import * as view from "./application/plan-view";
import * as stats from "./application/stats";
import type { PlanProfile } from "./domain/plan-profile";
import { supabasePlanStore } from "./infrastructure/supabase-plan-store";

export {
  LEVELS,
  TESTLETS_PER_SKILL,
  levelsFor,
  nearestLevel,
  nextLevel,
  placementOverall,
  skillBand,
  testletBand,
  type Level,
} from "./domain/adaptive";
export {
  DEFAULT_BAND,
  SKILL_CODES,
  predictBands,
  roundHalf,
  roundOverall,
  tierOf,
  type BandInput,
  type BandSource,
  type PredictedBands,
  type SkillBand,
  type SkillCode,
  type Tier,
} from "./domain/band";
export { addDays, weekdayOf } from "./domain/dates";
export { MASTERY_TYPES, PASSES_TO_MASTER, firstRoundBand, planMasteryOf, type MasteryGroup, type MasteryState } from "./domain/mastery";
export { type Milestone } from "./domain/milestones";
export { RECENT_DAYS, pickPart, preferredPart, weakestType, type PartCandidate } from "./domain/pick-content";
export type { PlanProfile } from "./domain/plan-profile";
export { type PlanKind } from "./domain/week-template";
export { daysToExamOf, type DashboardHeader, type ResumeCard } from "./application/dashboard";
export { levelOfPart, type DoneTestlet, type NextTestlet, type PlacementOutcome, type PlacementSkill } from "./application/diagnostic";
export { readPartPool } from "./application/learner-stats";
export { focusSkills, type PlanItemView, type TodayPlan } from "./application/plan-learner";
export { feasibilityOf, type Feasibility } from "./application/plan-today";
export type { PlanDay, PlanView, WeekCard } from "./application/plan-view";
export { STATS_RANGES, activityCount, heatLevel, type StatsRange, type StatsView } from "./application/stats";

const portsOf = (ctx: UserContext): PlanPorts => ({
  store: supabasePlanStore(ctx.db),
  recentTests: (limit) => readHistory(ctx, limit),
  userId: ctx.userId,
  now: () => new Date(),
});

export const readPlanProfile = (ctx: UserContext) => profile.readPlanProfile(portsOf(ctx));
export const readPlacement = (ctx: UserContext) => profile.readPlacement(portsOf(ctx));
export const readBandInput = (ctx: UserContext, learner: PlanProfile) => profile.readBandInput(portsOf(ctx), learner);
export const readTypeStats = (ctx: UserContext, since: string | null) => learnerStats.readTypeStats(portsOf(ctx), since);
export const readDashboardHeader = (ctx: UserContext) => dashboard.readDashboardHeader(portsOf(ctx));
export const readResume = (ctx: UserContext) => dashboard.readResume(portsOf(ctx));
export const nextTestlet = (ctx: UserContext, skill: diagnostic.PlacementSkill, done: diagnostic.DoneTestlet[]) =>
  diagnostic.nextTestlet(portsOf(ctx), skill, done);
export const finishPlacement = (ctx: UserContext, input: Record<diagnostic.PlacementSkill, diagnostic.DoneTestlet[]>) =>
  diagnostic.finishPlacement(portsOf(ctx), input);
export const readPlanView = (ctx: UserContext, selected?: string) => view.readPlanView(portsOf(ctx), selected);
export const readTodayPlan = (ctx: UserContext) => today.readTodayPlan(portsOf(ctx));
export const regeneratePlan = (ctx: UserContext) => today.regeneratePlan(portsOf(ctx));
export const readPredictedBands = (ctx: UserContext) => today.readPredictedBands(portsOf(ctx));
export const readStats = (ctx: UserContext, range: stats.StatsRange) => stats.readStats(portsOf(ctx), range);
