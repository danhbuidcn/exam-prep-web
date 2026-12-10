import { HOURS_PER_BAND } from "@exam-prep/shared";
import type { PlanPorts } from "./plan-ports";
import { predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "../domain/band";
import { readBandInput, readPlanProfile } from "./learner-data";
import { TodayPlan, loadLearner, routeOf, toView } from "./plan-learner";
import { PlanState, ensurePlan, ensureWeek, insertTasks, readItems, weekTasks } from "./plan-week";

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

export async function readTodayPlan(ports: PlanPorts): Promise<TodayPlan> {
  return todayOf(await ensurePlan(ports));
}

export type Feasibility = {
  label: "feasible" | "ambitious" | "very_ambitious";
  hoursNeeded: { min: number; max: number };
  hoursAvailable: number;
};

export function feasibilityOf(overall: number, target: number, weeksLeft: number, minutesPerDay: number, daysPerWeek: number): Feasibility {
  const gain = Math.max(0, target - overall);
  const hoursNeeded = { min: Math.round(gain * HOURS_PER_BAND.min), max: Math.round(gain * HOURS_PER_BAND.max) };
  const hoursAvailable = Math.round((weeksLeft * minutesPerDay * daysPerWeek) / 60);
  const ratio = hoursNeeded.min === 0 ? Infinity : hoursAvailable / hoursNeeded.min;
  return { label: ratio >= 1 ? "feasible" : ratio >= 0.5 ? "ambitious" : "very_ambitious", hoursNeeded, hoursAvailable };
}

export async function regeneratePlan(ports: PlanPorts): Promise<TodayPlan> {
  const learner = await loadLearner(ports);
  const plan = await ensureWeek(ports, learner);
  const { today } = learner;
  await ports.store.dropPendingFrom(plan.id, today);
  const kept = await readItems(ports, plan.id);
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
  await ports.store.updatePlan(plan.id, { tier, focus_skill: focus });
  await insertTasks(ports, plan.id, fresh);
  return readTodayPlan(ports);
}

export async function readPredictedBands(
  ports: PlanPorts,
): Promise<PredictedBands & { targets: Record<SkillCode, number>; target: number; tier: Tier }> {
  const profile = await readPlanProfile(ports);
  const { input } = await readBandInput(ports, profile);
  const bands = predictBands(input);
  return { ...bands, targets: profile.targets, target: profile.targetOverall, tier: tierOf(bands.overall) };
}
