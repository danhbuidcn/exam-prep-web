// F11: reads the learning road, finishes items, and keeps the day streak.
import { ConflictError, NotFoundError } from "../errors";
import { localDay } from "../progress/streak";
import { predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "../plan/band";
import { readBandInput, readPlacement, readPlanProfile, type PlanProfile } from "../plan/data";
import { addDays, weekdayOf } from "../plan/dates";
import type { PlanKind } from "../plan/week-template";
import type { UserContext } from "../user-context";
import {
  DIAGNOSTIC_KEY,
  MILESTONE_BANDS,
  MILESTONE_UNITS,
  STEPS_PER_UNIT,
  TIER_FIRST_UNIT,
  UNITS,
  UNIT_TOPICS,
  grammarOfUnit,
  milestoneOfUnit,
  questionTypeOfUnit,
  parseItemKey,
  stepOf,
  tierOfUnit,
  type StepType,
} from "./curriculum";
import { resolveRoadTargets, withRoad } from "./hrefs";
import { currentStepNo, streakOf, unitOfStepNo, unitSteps, unitState, type RoadOptions, type RoadStepState, type StepState, type UnitState } from "./progress";

export type RoadItem = {
  id: string;
  kind: PlanKind | "diagnostic";
  skill: SkillCode | null;
  title: string | null;
  minutes: number;
  questionType: string | null;
  done: boolean;
  /** Where "Bắt đầu" goes; null while the step is locked. */
  href: string | null;
};
export type RoadStep = { no: number; index: number; type: StepType; state: StepState; done: number; total: number; minutes: number; items: RoadItem[] };
export type RoadUnit = {
  index: number;
  tier: Tier;
  topic: string;
  state: UnitState;
  stepsDone: number;
  /** Focus of the unit: grammar slug (foundation, `road.grammar.<slug>`), main question type (format, `road.qtype.<slug>`). */
  grammar: string | null;
  questionType: { skill: "reading" | "listening"; slug: string } | null;
};
export type RoadMilestone = { m: number; band: number; unit: number; current: boolean };
export type RoadHeader = {
  band: number;
  estimated: boolean;
  target: number;
  milestone: number;
  milestoneBand: number;
  unit: number;
  units: number;
  /** Share (0–100) of the whole road finished, by steps. */
  progress: number;
  streak: number;
  /** Items finished today (local day). 0 → today's goal not met yet. */
  todayDone: number;
  /** Today and the 6 days before it, oldest first: did the learner finish an item that day. */
  last7: boolean[];
  /** Weekday of today, 0 = Monday … 6 = Sunday (labels of `last7`). */
  weekday: number;
  bands: Record<SkillCode, number>;
  targets: Record<SkillCode, number>;
  name: string | null;
};
export type RoadView = {
  header: RoadHeader;
  units: RoadUnit[];
  current: { index: number; steps: RoadStep[] };
  milestones: RoadMilestone[];
  /** The placement check is offered in the first step (no result yet, not skipped). */
  diagnostic: boolean;
};

type Loaded = {
  profile: PlanProfile;
  bands: PredictedBands;
  today: string;
  options: RoadOptions;
  /** Local days with at least one finished item. */
  doneDays: Set<string>;
  todayDone: number;
  placement: boolean;
};

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

/** The unit a learner starts at: the first one of the tier their predicted band puts them in. */
export const startUnitFor = (overall: number): number => TIER_FIRST_UNIT[tierOf(overall)];

async function load(ctx: UserContext): Promise<Loaded> {
  const profile = await readPlanProfile(ctx);
  const today = localDay(new Date(), profile.timezone);
  const [{ input }, placement, rows] = await Promise.all([
    readBandInput(ctx, profile),
    readPlacement(ctx),
    ctx.db.from("road_item_progress").select("item_key, done_at").eq("program", "ielts").then((r) => check<{ item_key: string; done_at: string }[]>(r as never)),
  ]);
  const bands = predictBands(input);
  const done = new Set(rows.map((r) => r.item_key));
  if (placement) done.add(DIAGNOSTIC_KEY);

  // The level is known once there is a placement check, a graded work or a self-reported band.
  const known = bands.r.source !== "default" || bands.l.source !== "default";
  let startUnit = profile.roadStartUnit;
  if (!startUnit) {
    startUnit = known ? startUnitFor(bands.overall) : 1;
    if (known) check(await ctx.db.from("ielts_profiles").update({ road_start_unit: startUnit }).eq("user_id", ctx.userId).select("user_id"));
  }

  const doneDays = new Set(rows.filter((r) => r.item_key !== DIAGNOSTIC_KEY).map((r) => localDay(new Date(r.done_at), profile.timezone)));
  const todayDone = rows.filter((r) => r.item_key !== DIAGNOSTIC_KEY && localDay(new Date(r.done_at), profile.timezone) === today).length;
  return {
    profile,
    bands,
    today,
    doneDays,
    todayDone,
    placement: Boolean(placement),
    options: { startUnit, done, showDiagnostic: !done.has(DIAGNOSTIC_KEY) },
  };
}

const minutesOf = (steps: RoadStepState) => steps.step.items.reduce((sum, i) => sum + i.minutes, 0);

async function stepViews(ctx: UserContext, loaded: Loaded, states: RoadStepState[]): Promise<RoadStep[]> {
  const { options, bands, today, profile } = loaded;
  const open = states.filter((s) => s.state !== "locked");
  const requests = open.flatMap((s) => s.step.items.map((i) => ({ key: i.key, kind: i.kind, skill: i.skill, minutes: i.minutes, unit: s.step.unit, questionType: i.questionType })));
  const targets = requests.length
    ? await resolveRoadTargets(ctx, requests, { today, module: profile.module, bands: { r: bands.r.band, l: bands.l.band, w: bands.w.band, s: bands.s.band } })
    : new Map();
  return states.map((s) => {
    const items: RoadItem[] = s.keys.map((key) => {
      if (key === DIAGNOSTIC_KEY) {
        return { id: key, kind: "diagnostic", skill: null, title: null, minutes: 10, questionType: null, done: options.done.has(key), href: s.state === "locked" ? null : withRoad("/ielts/diagnostic", key) };
      }
      const def = s.step.items.find((i) => i.key === key)!;
      const target = targets.get(key);
      return {
        id: key,
        kind: def.kind,
        skill: def.skill,
        title: target?.title ?? null,
        minutes: def.minutes,
        questionType: target?.questionType ?? def.questionType,
        done: unitDoneOf(options, s, key),
        href: s.state === "locked" || !target ? null : withRoad(target.href, key),
      };
    });
    return { no: s.step.no, index: s.step.index, type: s.step.type, state: s.state, done: s.doneCount, total: s.total, minutes: minutesOf(s) + (s.keys.includes(DIAGNOSTIC_KEY) ? 10 : 0), items };
  });
}

/** Items of units before the start unit count as done even without a stored row. */
const unitDoneOf = (options: RoadOptions, s: RoadStepState, key: string) => s.step.unit < options.startUnit || options.done.has(key);

function header(loaded: Loaded, currentUnit: number, unitDone: number): RoadHeader {
  const { profile, bands, today, doneDays } = loaded;
  const milestone = milestoneOfUnit(currentUnit);
  const stepsDone = (currentUnit - 1) * STEPS_PER_UNIT + unitDone;
  return {
    band: bands.overall,
    estimated: bands.estimated,
    target: profile.targetOverall,
    milestone,
    milestoneBand: Math.min(MILESTONE_BANDS[milestone - 1], profile.targetOverall),
    unit: currentUnit,
    units: UNITS,
    progress: Math.min(100, Math.round((stepsDone / (UNITS * STEPS_PER_UNIT)) * 100)),
    streak: streakOf(doneDays, today),
    todayDone: loaded.todayDone,
    last7: Array.from({ length: 7 }, (_, i) => doneDays.has(addDays(today, i - 6))),
    weekday: weekdayOf(today),
    bands: { r: bands.r.band, l: bands.l.band, w: bands.w.band, s: bands.s.band },
    targets: profile.targets,
    name: profile.name,
  };
}

export async function readRoad(ctx: UserContext): Promise<RoadView> {
  const loaded = await load(ctx);
  const { options } = loaded;
  const currentNo = currentStepNo(options);
  const currentUnit = unitOfStepNo(currentNo);
  const states = unitSteps(currentUnit, options);
  const unitDone = states.filter((s) => s.state === "done").length;
  const units: RoadUnit[] = Array.from({ length: UNITS }, (_, i) => {
    const index = i + 1;
    const state = unitState(index, currentUnit);
    const main = questionTypeOfUnit(index);
    return {
      index,
      tier: tierOfUnit(index),
      topic: UNIT_TOPICS[i],
      state,
      stepsDone: state === "past" ? STEPS_PER_UNIT : state === "current" ? unitDone : 0,
      grammar: grammarOfUnit(index)?.slug ?? null,
      questionType: main ? { skill: main.skill, slug: main.slug } : null,
    };
  });
  const milestone = milestoneOfUnit(currentUnit);
  return {
    header: header(loaded, currentUnit, unitDone),
    units,
    current: { index: currentUnit, steps: await stepViews(ctx, loaded, states) },
    milestones: MILESTONE_UNITS.map((unit, i) => ({ m: i + 1, band: MILESTONE_BANDS[i], unit, current: i + 1 === milestone })),
    diagnostic: options.showDiagnostic,
  };
}

/** Steps of any unit: past units are all done, future units all locked (preview, no links). */
export async function readRoadUnit(ctx: UserContext, unit: number): Promise<{ index: number; steps: RoadStep[] }> {
  if (!Number.isInteger(unit) || unit < 1 || unit > UNITS) throw new NotFoundError("Unit not found");
  const loaded = await load(ctx);
  return { index: unit, steps: await stepViews(ctx, loaded, unitSteps(unit, loaded.options)) };
}

const stepOfNo = (no: number) => stepOf(Math.ceil(no / STEPS_PER_UNIT), ((no - 1) % STEPS_PER_UNIT) + 1);

export type RoadDoneResult = {
  key: string;
  stepNo: number;
  stepType: StepType;
  stepDone: number;
  stepTotal: number;
  stepComplete: boolean;
  /** Number of the step this one opened (null when the step is not finished yet or it was the last). */
  openedStepNo: number | null;
  openedStepType: StepType | null;
  unitComplete: boolean;
  /** First finished item of today → "Đạt mục tiêu hôm nay". */
  firstToday: boolean;
  alreadyDone: boolean;
  streak: number;
  titleKind: PlanKind | "diagnostic";
};

/** Finishes one item (called by the result screen of a take screen opened with `?from=road&node=`). */
export async function markRoadItemDone(ctx: UserContext, key: string): Promise<RoadDoneResult> {
  const parsed = key === DIAGNOSTIC_KEY ? null : parseItemKey(key);
  if (key !== DIAGNOSTIC_KEY && !parsed) throw new NotFoundError("Item not found");
  const loaded = await load(ctx);
  // The placement check can be reported again after it was done or skipped: it counts once.
  const options: RoadOptions = key === DIAGNOSTIC_KEY ? { ...loaded.options, showDiagnostic: true } : loaded.options;
  const kind: PlanKind | "diagnostic" = parsed ? parsed.item.kind : "diagnostic";
  // The placement check sits in the first step of the start unit.
  const unit = parsed ? parsed.step.unit : options.startUnit;
  const stepIndex = parsed ? parsed.step.index : 1;
  const before = unitSteps(unit, options).find((s) => s.step.index === stepIndex)!;
  if (before.state === "locked" || !before.keys.includes(key)) throw new ConflictError("This step is locked");

  const alreadyDone = unitDoneOf(options, before, key);
  if (!alreadyDone) {
    check(
      await ctx.db
        .from("road_item_progress")
        .upsert({ user_id: ctx.userId, program: "ielts", item_key: key, kind }, { onConflict: "user_id,program,item_key", ignoreDuplicates: true })
        .select("id"),
    );
  }
  const done = new Set(options.done).add(key);
  const after: RoadOptions = { ...options, done };
  const step = unitSteps(unit, after).find((s) => s.step.index === stepIndex)!;
  const stepComplete = step.state === "done";
  const nextNo = currentStepNo(after);
  const opened = stepComplete && !alreadyDone && nextNo <= UNITS * STEPS_PER_UNIT ? nextNo : null;
  const streakDays = new Set(loaded.doneDays);
  if (!alreadyDone && key !== DIAGNOSTIC_KEY) streakDays.add(loaded.today);
  return {
    key,
    stepNo: step.step.no,
    stepType: step.step.type,
    stepDone: step.doneCount,
    stepTotal: step.total,
    stepComplete,
    openedStepNo: opened,
    openedStepType: opened ? stepOfNo(opened).type : null,
    unitComplete: stepComplete && step.step.index === STEPS_PER_UNIT,
    firstToday: !alreadyDone && key !== DIAGNOSTIC_KEY && loaded.todayDone === 0,
    alreadyDone,
    streak: streakOf(streakDays, loaded.today),
    titleKind: kind,
  };
}

/** "Bỏ qua kiểm tra đầu vào": the first step no longer waits for it. */
export async function skipDiagnostic(ctx: UserContext): Promise<void> {
  check(
    await ctx.db
      .from("road_item_progress")
      .upsert({ user_id: ctx.userId, program: "ielts", item_key: DIAGNOSTIC_KEY, kind: "diagnostic" }, { onConflict: "user_id,program,item_key", ignoreDuplicates: true })
      .select("id"),
  );
}
