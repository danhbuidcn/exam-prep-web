// F5 + F6: creates the week's plan when it is first needed, fills in today's tests, and marks tasks done.
import { HOURS_PER_BAND } from "@exam-prep/shared";
import { localDay } from "../progress/streak";
import type { UserContext } from "../user-context";
import { predictBands, SKILL_CODES, tierOf, type PredictedBands, type SkillCode, type Tier } from "./band";
import { completedTasks, type OpenTask } from "./completion";
import { readActivity, readBandInput, readExamBands, readPartPool, readPlanProfile, readTypeStats, type PlanProfile } from "./data";
import { addDays, daysBetween, mondayOf, weekDays, weekdayOf, weekIndexOf } from "./dates";
import { examSundays, generateWeek, restDays, type GeneratedTask } from "./generate-week";
import { defaultSlotOf, EXTENSION_WEEKS, milestoneOfWeek, milestonesFor, totalWeeks, type Milestone } from "./milestones";
import { pickPart, preferredPart, RECENT_DAYS, weakestType, type PartCandidate } from "./pick-content";
import { AVAILABLE_KINDS, PRACTICE_SKILLS, type PlanKind } from "./week-template";

type PlanRow = { id: string; week_index: number; week_start: string; tier: string; milestone: number | null; focus_skill: string | null; is_extension: boolean };
type ItemRow = {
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

const ITEM_COLUMNS = "id, day, kind, skill, question_type, content_ref, content_parts, content_title, minutes, optional, position, status, done_at";
const PLAN_COLUMNS = "id, week_index, week_start, tier, milestone, focus_skill, is_extension";

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

const toView = (row: ItemRow, makeup = false): PlanItemView => ({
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

type Learner = { profile: PlanProfile; today: string; bands: PredictedBands; graded: Record<SkillCode, number> };

async function loadLearner(ctx: UserContext): Promise<Learner> {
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

/**
 * Milestones whose last week passed since the previous plan: passed when a mock exam that week reached
 * the band, otherwise +4 weeks (later milestones move too). Returns the extensions to keep.
 */
async function checkMilestones(ctx: UserContext, profile: PlanProfile, fromWeek: number, currentWeek: number): Promise<number[]> {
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

function weekTasks(learner: Learner, weekStart: string, route: Milestone[], isExtension: boolean): { tier: Tier; focus: SkillCode; tasks: GeneratedTask[] } {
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

const isExtensionWeek = (milestone: Milestone, week: number) => milestone.extendedBy > 0 && week > milestone.endWeek - milestone.extendedBy;

async function insertTasks(ctx: UserContext, planId: string, tasks: GeneratedTask[]) {
  if (!tasks.length) return;
  check(
    await ctx.db
      .from("plan_items")
      .insert(tasks.map((t) => ({ user_id: ctx.userId, plan_id: planId, day: t.day, kind: t.kind, skill: t.skill, minutes: t.minutes, optional: t.optional, position: t.position })))
      .select("id"),
  );
}

/** The plan of the current week, created on first use. */
async function ensureWeek(ctx: UserContext, learner: Learner): Promise<PlanRow> {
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
async function fillContent(ctx: UserContext, learner: Learner, items: ItemRow[]) {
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
async function markDone(ctx: UserContext, learner: Learner, weekStart: string, items: ItemRow[]) {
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

async function readItems(ctx: UserContext, planId: string): Promise<ItemRow[]> {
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

function todayOf(state: PlanState): TodayPlan {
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

export type PlanDay = { day: string; rest: boolean; skills: SkillCode[]; doneCount: number; totalCount: number; isToday: boolean };
export type WeekCard = { week: number; startDay: string; milestone: number; target: number; tier: Tier; focusSkill: SkillCode | null; isCurrent: boolean; isExtension: boolean };

export type PlanView = {
  today: TodayPlan;
  selectedDay: string;
  /** Tasks of the selected day when it is not today. */
  dayItems: PlanItemView[];
  week: PlanDay[];
  weekIndex: number;
  totalWeeks: number;
  weeksLeft: number;
  tier: Tier;
  focusSkill: SkillCode | null;
  isExtension: boolean;
  predicted: number;
  estimated: boolean;
  target: number;
  examDate: string | null;
  name: string | null;
  minutesPerDay: number;
  milestone: Milestone & { startDay: string; endDay: string };
  milestones: (Milestone & { startDay: string; endDay: string })[];
  milestoneProgress: number;
  feasibility: Feasibility;
  weeks: WeekCard[];
  /** Number of times the current milestone was extended (2+ → suggest more minutes / lower target / later exam). */
  extensions: number;
  /** The route ends after the exam date. */
  pastExam: boolean;
};

export async function readPlanView(ctx: UserContext, selected?: string): Promise<PlanView> {
  const state = await ensurePlan(ctx);
  const { learner, plan, items, route } = state;
  const { profile, today, bands } = learner;
  const days = weekDays(plan.week_start);
  const selectedDay = selected && days.includes(selected) ? selected : today;
  const rest = restDays(profile.daysPerWeek);
  const week = days.map((day, index) => {
    const tasks = items.filter((i) => i.day === day && !i.optional);
    return {
      day,
      rest: rest.includes(index) && !tasks.length,
      skills: [...new Set(tasks.map((t) => t.skill).filter(Boolean))] as SkillCode[],
      doneCount: tasks.filter((t) => t.status === "done").length,
      totalCount: tasks.length,
      isToday: day === today,
    };
  });
  const dated = (m: Milestone) => ({ ...m, startDay: addDays(profile.planStartDate!, (m.startWeek - 1) * 7), endDay: addDays(profile.planStartDate!, (m.endWeek - 1) * 7 + 6) });
  const weekIndex = plan.week_index;
  const total = totalWeeks(route);
  const milestone = dated(milestoneOfWeek(route, weekIndex));
  const span = milestone.endWeek - milestone.startWeek + 1;
  const weeksLeft = Math.max(0, total - weekIndex + 1);
  const tier = tierOf(bands.overall);
  const pastPlans = check(await ctx.db.from("plans").select("week_index, tier, focus_skill, is_extension").eq("program", "ielts")) as {
    week_index: number;
    tier: string;
    focus_skill: string | null;
    is_extension: boolean;
  }[];
  const weeks: WeekCard[] = Array.from({ length: total }, (_, i) => {
    const number = i + 1;
    const m = milestoneOfWeek(route, number);
    const saved = pastPlans.find((p) => p.week_index === number);
    return {
      week: number,
      startDay: addDays(profile.planStartDate!, i * 7),
      milestone: m.index,
      target: m.target,
      tier: (saved?.tier as Tier) ?? tier,
      focusSkill: (saved?.focus_skill as SkillCode | null) ?? (plan.focus_skill as SkillCode | null),
      isCurrent: number === weekIndex,
      isExtension: saved?.is_extension ?? isExtensionWeek(m, number),
    };
  });
  const lastDay = addDays(profile.planStartDate!, total * 7 - 1);
  return {
    today: todayOf(state),
    selectedDay,
    dayItems: selectedDay === today ? [] : items.filter((i) => i.day === selectedDay).map((i) => toView(i)),
    week,
    weekIndex,
    totalWeeks: total,
    weeksLeft,
    tier,
    focusSkill: plan.focus_skill as SkillCode | null,
    isExtension: plan.is_extension,
    predicted: bands.overall,
    estimated: bands.estimated,
    target: profile.targetOverall,
    examDate: profile.examDate,
    name: profile.name,
    minutesPerDay: profile.minutesPerDay,
    milestone,
    milestones: route.map(dated),
    milestoneProgress: Math.min(100, Math.round(((weekIndex - milestone.startWeek + (weekdayOf(today) + 1) / 7) / span) * 100)),
    feasibility: feasibilityOf(bands.overall, profile.targetOverall, weeksLeft, profile.minutesPerDay, profile.daysPerWeek),
    weeks,
    extensions: Math.round(milestone.extendedBy / EXTENSION_WEEKS),
    pastExam: Boolean(profile.examDate && lastDay > profile.examDate && daysBetween(profile.examDate, lastDay) > 6),
  };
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

export { SKILL_CODES };
