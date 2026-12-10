import { localDay } from "../../study";
import type { PlanPorts } from "./plan-ports";
import { tierOf, type SkillCode, type Tier } from "../domain/band";
import { completedTasks, type OpenTask } from "../domain/completion";
import { readActivity, readExamBands, readPartPool, readTypeStats, type PlanProfile } from "./learner-data";
import { addDays, mondayOf, weekIndexOf } from "../domain/dates";
import { examSundays, generateWeek, type GeneratedTask } from "../domain/generate-week";
import { defaultSlotOf, EXTENSION_WEEKS, milestoneOfWeek, type Milestone } from "../domain/milestones";
import { pickPart, preferredPart, RECENT_DAYS, weakestType, type PartCandidate } from "../domain/pick-content";
import { AVAILABLE_KINDS, type PlanKind } from "../domain/week-template";
import { ItemRow, Learner, PlanRow, focusSkills, loadLearner, routeOf } from "./plan-learner";

export async function checkMilestones(ports: PlanPorts, profile: PlanProfile, fromWeek: number, currentWeek: number): Promise<number[]> {
  const extensions = [...profile.milestoneExt];
  let index = 0;
  for (let guard = 0; guard < 12; guard++) {
    const route = routeOf(profile, extensions);
    const due = route.slice(index).find((m) => m.endWeek >= fromWeek && m.endWeek < currentWeek);
    if (!due) break;
    const monday = addDays(profile.planStartDate!, (due.endWeek - 1) * 7);
    const bands = await readExamBands(ports, `${monday}T00:00:00Z`, `${addDays(monday, 7)}T00:00:00Z`);
    if (bands.some((band) => band >= due.target)) {
      index = due.index;
      continue;
    }
    extensions[defaultSlotOf(route, due, profile.targetOverall)] += EXTENSION_WEEKS;
    index = due.index - 1;
  }
  return extensions;
}

export function weekTasks(
  learner: Learner,
  weekStart: string,
  route: Milestone[],
  isExtension: boolean,
): { tier: Tier; focus: SkillCode; tasks: GeneratedTask[] } {
  const { profile, bands, graded } = learner;
  const tier = tierOf(bands.overall);
  const { focus, near } = focusSkills(bands, profile.targets, graded);
  const tasks = generateWeek({
    weekStart,
    tier,
    minutesPerDay: profile.minutesPerDay,
    daysPerWeek: profile.daysPerWeek,
    focusSkill: focus,
    nearSkill: near,
    isExtension,
    examDays: examSundays(
      profile.planStartDate!,
      route.map((m) => m.endWeek),
      profile.examDate,
    ),
    available: AVAILABLE_KINDS,
  });
  return { tier, focus, tasks };
}

export const isExtensionWeek = (milestone: Milestone, week: number) =>
  milestone.extendedBy > 0 && week > milestone.endWeek - milestone.extendedBy;

export const insertTasks = (ports: PlanPorts, planId: string, tasks: GeneratedTask[]) => ports.store.addItems(ports.userId, planId, tasks);

export async function ensureWeek(ports: PlanPorts, learner: Learner): Promise<PlanRow> {
  const { profile, today } = learner;
  const weekStart = mondayOf(today);
  const existing = await ports.store.planOfWeek(weekStart);
  if (existing) return existing;

  const weekIndex = weekIndexOf(profile.planStartDate!, today);
  const previous = await ports.store.lastWeekIndex();
  if (previous !== null) {
    const extensions = await checkMilestones(ports, profile, previous, weekIndex);
    if (extensions.some((n, i) => n !== profile.milestoneExt[i])) {
      await ports.store.saveProfile(ports.userId, { milestone_ext: extensions });
      profile.milestoneExt = extensions;
    }
  }
  const route = routeOf(profile);
  const milestone = milestoneOfWeek(route, weekIndex);
  const isExtension = isExtensionWeek(milestone, weekIndex);
  const { tier, focus, tasks } = weekTasks(learner, weekStart, route, isExtension);
  const inserted = await ports.store.createPlan(ports.userId, {
    week_index: weekIndex,
    week_start: weekStart,
    tier,
    milestone: milestone.index,
    focus_skill: focus,
    is_extension: isExtension,
  });
  if (inserted === "exists") return (await ports.store.planOfWeek(weekStart))!;
  await insertTasks(
    ports,
    inserted.id,
    tasks.filter((t) => t.day >= today),
  );
  return inserted;
}

export async function fillContent(ports: PlanPorts, learner: Learner, items: ItemRow[]) {
  const open = items.filter(
    (i) => i.status === "pending" && !i.content_ref && i.day <= learner.today && ["reading", "listening", "weekly_check"].includes(i.kind),
  );
  if (!open.length) return;
  const { stats, lastDone } = await readTypeStats(ports, `${addDays(learner.today, -RECENT_DAYS)}T00:00:00Z`);
  const pools: Partial<Record<"reading" | "listening", PartCandidate[]>> = {};
  const exclude = new Set<string>();
  for (const item of open) {
    const skill = item.skill === "r" ? "reading" : "listening";
    pools[skill] ??= await readPartPool(skill, learner.profile.module);
    const pool = pools[skill]!;
    const weakType = weakestType(
      stats.filter((s) => s.skill === skill),
      [...new Set(pool.flatMap((p) => Object.keys(p.types)))],
    );
    const options = {
      lastDone,
      today: learner.today,
      weakType,
      preferred: preferredPart(skill, learner.bands[item.skill as SkillCode].band),
      exclude,
    };
    const first = pickPart(pool, options);
    if (!first) continue;
    exclude.add(`${first.testId}:${first.partNumber}`);
    const parts = [first.partNumber];
    if (item.minutes >= 40) {
      const next = pool.find(
        (p) => p.testId === first.testId && p.partNumber === first.partNumber + 1 && !exclude.has(`${p.testId}:${p.partNumber}`),
      );
      if (next) {
        parts.push(next.partNumber);
        exclude.add(`${next.testId}:${next.partNumber}`);
      }
    }
    const patch = {
      content_type: "test",
      content_ref: first.testId,
      content_parts: parts,
      content_title: first.title,
      question_type: weakType && first.types[weakType] ? weakType : null,
    };
    await ports.store.setItemContent(item.id, patch);
    Object.assign(item, patch);
  }
}

export async function markDone(ports: PlanPorts, learner: Learner, weekStart: string, items: ItemRow[]) {
  const tz = learner.profile.timezone;
  const tasks: OpenTask[] = items
    .filter((i) => i.day <= learner.today && i.status !== "skipped")
    .map((i) => ({
      id: i.id,
      day: i.day,
      kind: i.kind as PlanKind,
      skill: i.skill,
      contentRef: i.content_ref,
      optional: i.optional,
      doneDay: i.status === "done" && i.done_at ? localDay(new Date(i.done_at), tz) : null,
    }));
  if (!tasks.some((t) => !t.doneDay)) return;
  const activity = await readActivity(ports, weekStart, learner.today, tz);
  const done = completedTasks(tasks, activity, learner.today);
  for (const { id, day } of done) {
    const doneAt = day === learner.today ? new Date().toISOString() : `${day}T12:00:00Z`;
    await ports.store.markItemDone(id, doneAt);
    const row = items.find((i) => i.id === id)!;
    row.status = "done";
    row.done_at = doneAt;
  }
}

export async function readItems(ports: PlanPorts, planId: string): Promise<ItemRow[]> {
  return ports.store.items(planId);
}

export type PlanState = { learner: Learner; plan: PlanRow; items: ItemRow[]; route: Milestone[] };

export async function ensurePlan(ports: PlanPorts): Promise<PlanState> {
  const learner = await loadLearner(ports);
  const plan = await ensureWeek(ports, learner);
  const items = await readItems(ports, plan.id);
  await fillContent(ports, learner, items);
  await markDone(ports, learner, plan.week_start, items);
  return { learner, plan, items, route: routeOf(learner.profile) };
}
