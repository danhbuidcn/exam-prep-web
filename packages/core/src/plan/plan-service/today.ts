import { HOURS_PER_BAND } from "@exam-prep/shared";
import type { UserContext } from "../../user-context";
import { predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "../band";
import { readBandInput, readPlanProfile } from "../data";
import { check } from "../../db/check";
import { TodayPlan, loadLearner, routeOf, toView } from "./learner";
import { PlanState, ensurePlan, ensureWeek, insertTasks, readItems, weekTasks } from "./week";

export function todayOf(state: PlanState): TodayPlan {
  const { learner, plan, items } = state;
  const today = learner.today;
  const todays = items.filter((i) => i.day === today);
  const required = todays.filter((i) => !i.optional).map((i) => toView(i));
  const optional = todays.filter((i) => i.optional).map((i) => toView(i));
  const makeup = items.filter((i) => i.day < today && !i.optional && i.status === "pending").map((i) => toView(i, true));
  return {
    day: today,
    weekIndex: plan.week_index,
    focusSkill: plan.focus_skill as SkillCode | null,
    rest: todays.length === 0,
    required,
    optional,
    makeup,
    doneCount: required.filter((i) => i.done).length,
    totalCount: required.length,
    requiredMinutes: required.reduce((sum, i) => sum + i.minutes, 0),
    bands: { r: learner.bands.r.band, l: learner.bands.l.band, w: learner.bands.w.band, s: learner.bands.s.band },
  };
}

export async function readTodayPlan(ctx: UserContext): Promise<TodayPlan> {
  return todayOf(await ensurePlan(ctx));
}

export type Feasibility = { label: "feasible" | "ambitious" | "very_ambitious"; hoursNeeded: { min: number; max: number }; hoursAvailable: number };

export function feasibilityOf(overall: number, target: number, weeksLeft: number, minutesPerDay: number, daysPerWeek: number): Feasibility {
  const gain = Math.max(0, target - overall);
  const hoursNeeded = { min: Math.round(gain * HOURS_PER_BAND.min), max: Math.round(gain * HOURS_PER_BAND.max) };
  const hoursAvailable = Math.round((weeksLeft * minutesPerDay * daysPerWeek) / 60);
  const ratio = hoursNeeded.min === 0 ? Infinity : hoursAvailable / hoursNeeded.min;
  return { label: ratio >= 1 ? "feasible" : ratio >= 0.5 ? "ambitious" : "very_ambitious", hoursNeeded, hoursAvailable };
}

/**
 * "Update my plan": rebuilds the rest of this week from the newest bands. Done tasks stay;
 * a done task today removes one new task of the same kind so nothing is asked twice.
 */
export async function regeneratePlan(ctx: UserContext): Promise<TodayPlan> {
  const learner = await loadLearner(ctx);
  const plan = await ensureWeek(ctx, learner);
  const { today } = learner;
  check(await ctx.db.from("plan_items").delete().eq("plan_id", plan.id).eq("status", "pending").gte("day", today).select("id"));
  const kept = await readItems(ctx, plan.id);
  const route = routeOf(learner.profile);
  const { tier, focus, tasks } = weekTasks(learner, plan.week_start, route, plan.is_extension);
  const doneToday = kept.filter((i) => i.day === today).map((i) => i.kind);
  const fresh = tasks.filter((t) => {
    if (t.day < today) return false;
    if (t.day === today) {
      const index = doneToday.indexOf(t.kind);
      if (index >= 0) {
        doneToday.splice(index, 1);
        return false;
      }
    }
    return true;
  });
  check(await ctx.db.from("plans").update({ tier, focus_skill: focus }).eq("id", plan.id).select("id"));
  await insertTasks(ctx, plan.id, fresh);
  return readTodayPlan(ctx);
}

export async function readPredictedBands(ctx: UserContext): Promise<PredictedBands & { targets: Record<SkillCode, number>; target: number; tier: Tier }> {
  const profile = await readPlanProfile(ctx);
  const { input } = await readBandInput(ctx, profile);
  const bands = predictBands(input);
  return { ...bands, targets: profile.targets, target: profile.targetOverall, tier: tierOf(bands.overall) };
}
