import { localDay } from "../../progress/streak";
import type { UserContext } from "../../user-context";
import { tierOf, type SkillCode, type Tier } from "../band";
import { completedTasks, type OpenTask } from "../completion";
import { readActivity, readExamBands, readPartPool, readTypeStats, type PlanProfile } from "../data";
import { addDays, mondayOf, weekIndexOf } from "../dates";
import { examSundays, generateWeek, type GeneratedTask } from "../generate-week";
import { defaultSlotOf, EXTENSION_WEEKS, milestoneOfWeek, type Milestone } from "../milestones";
import { pickPart, preferredPart, RECENT_DAYS, weakestType, type PartCandidate } from "../pick-content";
import { AVAILABLE_KINDS, type PlanKind } from "../week-template";
import { check } from "../../db/check";
import { ITEM_COLUMNS, ItemRow, Learner, PLAN_COLUMNS, PlanRow, focusSkills, loadLearner, routeOf } from "./learner";

/**
 * Milestones whose last week passed since the previous plan: passed when a mock exam that week reached
 * the band, otherwise +4 weeks (later milestones move too). Returns the extensions to keep.
 */
export async function checkMilestones(ctx: UserContext, profile: PlanProfile, fromWeek: number, currentWeek: number): Promise<number[]> {
  const extensions = [...profile.milestoneExt];
  let index = 0;
  for (let guard = 0; guard < 12; guard++) {
    const route = routeOf(profile, extensions);
    const due = route.slice(index).find((m) => m.endWeek >= fromWeek && m.endWeek < currentWeek);
    if (!due) break;
    const monday = addDays(profile.planStartDate!, (due.endWeek - 1) * 7);
    const bands = await readExamBands(ctx, `${monday}T00:00:00Z`, `${addDays(monday, 7)}T00:00:00Z`);
    if (bands.some((band) => band >= due.target)) {
      index = due.index;
      continue;
    }
    extensions[defaultSlotOf(route, due, profile.targetOverall)] += EXTENSION_WEEKS;
    index = due.index - 1;
  }
  return extensions;
}

export function weekTasks(learner: Learner, weekStart: string, route: Milestone[], isExtension: boolean): { tier: Tier; focus: SkillCode; tasks: GeneratedTask[] } {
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
    examDays: examSundays(profile.planStartDate!, route.map((m) => m.endWeek), profile.examDate),
    available: AVAILABLE_KINDS,
  });
  return { tier, focus, tasks };
}

export const isExtensionWeek = (milestone: Milestone, week: number) => milestone.extendedBy > 0 && week > milestone.endWeek - milestone.extendedBy;

export async function insertTasks(ctx: UserContext, planId: string, tasks: GeneratedTask[]) {
  if (!tasks.length) return;
  check(
    await ctx.db
      .from("plan_items")
      .insert(tasks.map((t) => ({ user_id: ctx.userId, plan_id: planId, day: t.day, kind: t.kind, skill: t.skill, minutes: t.minutes, optional: t.optional, position: t.position })))
      .select("id"),
  );
}

/** The plan of the current week, created on first use. */
export async function ensureWeek(ctx: UserContext, learner: Learner): Promise<PlanRow> {
  const { profile, today } = learner;
  const weekStart = mondayOf(today);
  const existing = check(await ctx.db.from("plans").select(PLAN_COLUMNS).eq("program", "ielts").eq("week_start", weekStart).maybeSingle()) as PlanRow | null;
  if (existing) return existing;

  const weekIndex = weekIndexOf(profile.planStartDate!, today);
  const previous = check(await ctx.db.from("plans").select("week_index").eq("program", "ielts").order("week_start", { ascending: false }).limit(1)) as { week_index: number }[];
  if (previous.length) {
    const extensions = await checkMilestones(ctx, profile, previous[0].week_index, weekIndex);
    if (extensions.some((n, i) => n !== profile.milestoneExt[i])) {
      check(await ctx.db.from("ielts_profiles").update({ milestone_ext: extensions }).eq("user_id", ctx.userId).select("user_id"));
      profile.milestoneExt = extensions;
    }
  }
  const route = routeOf(profile);
  const milestone = milestoneOfWeek(route, weekIndex);
  const isExtension = isExtensionWeek(milestone, weekIndex);
  const { tier, focus, tasks } = weekTasks(learner, weekStart, route, isExtension);
  const inserted = await ctx.db
    .from("plans")
    .insert({ user_id: ctx.userId, program: "ielts", week_index: weekIndex, week_start: weekStart, tier, milestone: milestone.index, focus_skill: focus, is_extension: isExtension })
    .select(PLAN_COLUMNS)
    .single();
  if (inserted.error) {
    // Another request created it first.
    if ((inserted.error as { code?: string }).code === "23505") {
      return check(await ctx.db.from("plans").select(PLAN_COLUMNS).eq("program", "ielts").eq("week_start", weekStart).single()) as PlanRow;
    }
    throw inserted.error;
  }
  // A week first opened mid-week starts today: days before it were never planned, so nothing is "missed".
  await insertTasks(ctx, inserted.data.id, tasks.filter((t) => t.day >= today));
  return inserted.data as PlanRow;
}

/** Picks the test part of today's (and make-up) Reading / Listening tasks that have none yet. */
export async function fillContent(ctx: UserContext, learner: Learner, items: ItemRow[]) {
  const open = items.filter((i) => i.status === "pending" && !i.content_ref && i.day <= learner.today && ["reading", "listening", "weekly_check"].includes(i.kind));
  if (!open.length) return;
  const { stats, lastDone } = await readTypeStats(ctx, `${addDays(learner.today, -RECENT_DAYS)}T00:00:00Z`);
  const pools: Partial<Record<"reading" | "listening", PartCandidate[]>> = {};
  const exclude = new Set<string>();
  for (const item of open) {
    const skill = item.skill === "r" ? "reading" : "listening";
    pools[skill] ??= await readPartPool(skill, learner.profile.module);
    const pool = pools[skill]!;
    const weakType = weakestType(stats.filter((s) => s.skill === skill), [...new Set(pool.flatMap((p) => Object.keys(p.types)))]);
    const options = { lastDone, today: learner.today, weakType, preferred: preferredPart(skill, learner.bands[item.skill as SkillCode].band), exclude };
    const first = pickPart(pool, options);
    if (!first) continue;
    exclude.add(`${first.testId}:${first.partNumber}`);
    const parts = [first.partNumber];
    if (item.minutes >= 40) {
      const next = pool.find((p) => p.testId === first.testId && p.partNumber === first.partNumber + 1 && !exclude.has(`${p.testId}:${p.partNumber}`));
      if (next) {
        parts.push(next.partNumber);
        exclude.add(`${next.testId}:${next.partNumber}`);
      }
    }
    const patch = { content_type: "test", content_ref: first.testId, content_parts: parts, content_title: first.title, question_type: weakType && first.types[weakType] ? weakType : null };
    check(await ctx.db.from("plan_items").update(patch).eq("id", item.id).select("id"));
    Object.assign(item, patch);
  }
}

/** Marks tasks of this week done from what the learner did each day. */
export async function markDone(ctx: UserContext, learner: Learner, weekStart: string, items: ItemRow[]) {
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
  const activity = await readActivity(ctx, weekStart, learner.today, tz);
  const done = completedTasks(tasks, activity, learner.today);
  for (const { id, day } of done) {
    const doneAt = day === learner.today ? new Date().toISOString() : `${day}T12:00:00Z`;
    check(await ctx.db.from("plan_items").update({ status: "done", done_at: doneAt }).eq("id", id).eq("status", "pending").select("id"));
    const row = items.find((i) => i.id === id)!;
    row.status = "done";
    row.done_at = doneAt;
  }
}

export async function readItems(ctx: UserContext, planId: string): Promise<ItemRow[]> {
  return check(await ctx.db.from("plan_items").select(ITEM_COLUMNS).eq("plan_id", planId).order("day").order("position")) as ItemRow[];
}

export type PlanState = { learner: Learner; plan: PlanRow; items: ItemRow[]; route: Milestone[] };

/** Opens the plan: creates the week if needed, picks today's tests, marks finished tasks. */
export async function ensurePlan(ctx: UserContext): Promise<PlanState> {
  const learner = await loadLearner(ctx);
  const plan = await ensureWeek(ctx, learner);
  const items = await readItems(ctx, plan.id);
  await fillContent(ctx, learner, items);
  await markDone(ctx, learner, plan.week_start, items);
  return { learner, plan, items, route: routeOf(learner.profile) };
}
