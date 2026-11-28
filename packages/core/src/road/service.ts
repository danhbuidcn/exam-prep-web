// F11: reads the learning road, finishes items, and keeps the day streak.
import { ConflictError, NotFoundError } from "../errors";
import { localDay } from "../progress/streak";
import { SKILL_CODES, predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "../plan/band";
import { readBandInput, readPlacement, readPlanProfile, type PlanProfile } from "../plan/data";
import { addDays, weekdayOf } from "../plan/dates";
import type { PlanKind } from "../plan/week-template";
import type { UserContext } from "../user-context";
import {
  DIAGNOSTIC_KEY,
  MILESTONE_UNITS,
  STEPS_PER_UNIT,
  TIER_FIRST_UNIT,
  startUnitFromSurvey,
  UNITS,
  UNIT_TOPICS,
  grammarOfUnit,
  milestoneOfUnit,
  questionTypeOfUnit,
  tierOfUnit,
  type StepDef,
  type StepType,
} from "./curriculum";
import { resolveRoadTargets, withRoad } from "./hrefs";
import { MILESTONE_WORDS, milestoneTarget, type RetryFocus } from "./milestone";
import { findStep, roadProgress, streakOf, unitState, type MilestoneRecord, type RoadOptions, type RoadProgress, type SegmentState, type StepState, type UnitState } from "./progress";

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
/** What names a step: "Bước N", "Ôn tập", "Kiểm tra chặng", "Kiểm tra mốc m", "Ôn luyện · Bước i", "Kiểm tra lại mốc m". */
export type StepRef = { no: number; index: number; type: StepType; retryOf: number | null; milestone: number | null };
export type RoadStep = StepRef & {
  state: StepState;
  /** Trophy whose check was not passed: taken again at the end of the retry unit. */
  redo: boolean;
  done: number;
  total: number;
  minutes: number;
  items: RoadItem[];
};
export type RoadUnit = {
  /** `12`, or `m1r1` for retry unit 1 of milestone 1 (Chặng Ôn luyện). */
  key: string;
  /** Unit number ("Chặng N"); a retry unit has the number of the milestone's last unit. */
  index: number;
  tier: Tier;
  topic: string;
  state: UnitState;
  stepsDone: number;
  /** Focus of the unit: grammar slug (foundation, `road.grammar.<slug>`), main question type (format, `road.qtype.<slug>`). */
  grammar: string | null;
  questionType: { skill: "reading" | "listening"; slug: string } | null;
  /** Retry unit inserted after a failed milestone check: what it works on. */
  retry: { m: number; r: number; focus: RetryFocus } | null;
};
/** `band`: the milestone's band capped by the learner's target; `words`: learned words it asks for. */
export type RoadMilestone = { m: number; band: number; words: number; unit: number; current: boolean; passed: boolean };
export type RoadHeader = {
  band: number;
  estimated: boolean;
  target: number;
  milestone: number;
  milestoneBand: number;
  /** In a retry unit of the current milestone ("Mốc m · Ôn luyện"). */
  retrying: boolean;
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
  /** Words learned (FSRS Review cards), the third milestone condition. */
  words: number;
  name: string | null;
};
export type RoadView = {
  header: RoadHeader;
  units: RoadUnit[];
  current: { key: string; index: number; steps: RoadStep[] };
  milestones: RoadMilestone[];
  /** The placement check is offered in the first step (no result yet, not skipped). */
  diagnostic: boolean;
};

export type Loaded = {
  profile: PlanProfile;
  bands: PredictedBands;
  today: string;
  options: RoadOptions;
  /** When each finished item was done. */
  doneAt: Map<string, string>;
  /** Local days with at least one finished item. */
  doneDays: Set<string>;
  todayDone: number;
  placement: boolean;
};

export type CheckRow = {
  milestone: number;
  attempt: number;
  passed: boolean;
  target: number;
  overall: number;
  bands: Record<SkillCode, number>;
  words: number;
  words_needed: number;
  low_skills: SkillCode[];
  focus_skills: SkillCode[];
  words_missing: number;
  created_at: string;
};
export const CHECK_COLS = "milestone, attempt, passed, target, overall, bands, words, words_needed, low_skills, focus_skills, words_missing, created_at";

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

/** The unit a learner starts at: the first one of the tier their predicted band puts them in. */
export const startUnitFor = (overall: number): number => TIER_FIRST_UNIT[tierOf(overall)];

/** Checks per milestone, oldest first → which retry units exist and whether the milestone is passed. */
export function milestoneRecords(rows: CheckRow[]): MilestoneRecord[] {
  return [1, 2, 3, 4].map((m) => {
    const own = rows.filter((r) => r.milestone === m).sort((a, b) => a.attempt - b.attempt);
    return { m, passed: own.some((r) => r.passed), failures: own.filter((r) => !r.passed).map((r) => ({ skills: r.focus_skills, words: r.words_missing > 0 })) };
  });
}

export async function loadRoad(ctx: UserContext): Promise<Loaded & { checks: CheckRow[] }> {
  const profile = await readPlanProfile(ctx);
  const today = localDay(new Date(), profile.timezone);
  const [{ input }, placement, rows, checks] = await Promise.all([
    readBandInput(ctx, profile),
    readPlacement(ctx),
    ctx.db.from("road_item_progress").select("item_key, done_at").eq("program", "ielts").then((r) => check<{ item_key: string; done_at: string }[]>(r as never)),
    ctx.db.from("road_milestone_checks").select(CHECK_COLS).eq("program", "ielts").then((r) => check<CheckRow[]>(r as never)),
  ]);
  const bands = predictBands(input);
  const done = new Set(rows.map((r) => r.item_key));
  if (placement) done.add(DIAGNOSTIC_KEY);

  // Decision: a placement check or graded work sets the start unit by the predicted band; without them the self-reported survey band decides.
  const tested = SKILL_CODES.some((skill) => bands[skill].source === "diagnostic" || bands[skill].source === "graded");
  const known = tested || profile.currentBand != null;
  let startUnit = profile.roadStartUnit;
  if (!startUnit) {
    startUnit = tested ? startUnitFor(bands.overall) : startUnitFromSurvey(profile.currentBand);
    if (known) check(await ctx.db.from("ielts_profiles").update({ road_start_unit: startUnit }).eq("user_id", ctx.userId).select("user_id"));
  }

  const items = rows.filter((r) => r.item_key !== DIAGNOSTIC_KEY);
  const doneDays = new Set(items.map((r) => localDay(new Date(r.done_at), profile.timezone)));
  const todayDone = items.filter((r) => localDay(new Date(r.done_at), profile.timezone) === today).length;
  return {
    profile,
    bands,
    today,
    doneAt: new Map(rows.map((r) => [r.item_key, r.done_at])),
    doneDays,
    todayDone,
    placement: Boolean(placement),
    checks,
    options: { startUnit, done, showDiagnostic: !done.has(DIAGNOSTIC_KEY), milestones: milestoneRecords(checks) },
  };
}

const minutesOf = (step: StepDef) => step.items.reduce((sum, i) => sum + i.minutes, 0);
export const stepRef = (step: StepDef): StepRef => ({ no: step.no, index: step.index, type: step.type, retryOf: step.retryOf, milestone: step.milestone });

/** Words learned: words with an FSRS card in the Review state. */
export async function learnedWords(ctx: UserContext): Promise<number> {
  return Number(check<number>(await ctx.db.rpc("learned_word_count")) ?? 0);
}

/** The milestone result page: where the trophy (and the check at the end of a retry unit) leads. */
export const milestoneHref = (m: number) => `/ielts/plan/milestone/${m}`;

async function stepViews(ctx: UserContext, loaded: Loaded, segment: SegmentState): Promise<RoadStep[]> {
  const { options, bands, today, profile } = loaded;
  const open = segment.steps.filter((s) => s.state !== "locked");
  const requests = open.flatMap((s) =>
    s.step.items.filter((i) => i.kind !== "milestone_check").map((i) => ({ key: i.key, kind: i.kind, skill: i.skill, minutes: i.minutes, unit: s.step.unit, questionType: i.questionType })),
  );
  const targets = requests.length
    ? await resolveRoadTargets(ctx, requests, { today, module: profile.module, bands: { r: bands.r.band, l: bands.l.band, w: bands.w.band, s: bands.s.band } })
    : new Map();
  const past = segment.segment.unit < options.startUnit;
  return segment.steps.map((s) => {
    const locked = s.state === "locked";
    const items: RoadItem[] = s.keys.map((key) => {
      if (key === DIAGNOSTIC_KEY) {
        return { id: key, kind: "diagnostic", skill: null, title: null, minutes: 10, questionType: null, done: options.done.has(key), href: locked ? null : withRoad("/ielts/diagnostic", key) };
      }
      const def = s.step.items.find((i) => i.key === key)!;
      const done = past || options.done.has(key);
      if (def.kind === "milestone_check") {
        const m = s.step.milestone ?? s.step.retryOf!;
        // The check is taken once per trophy / retry unit; the result page stays open to read it again.
        return { id: key, kind: def.kind, skill: null, title: null, minutes: def.minutes, questionType: null, done, href: locked ? null : milestoneHref(m) };
      }
      const target = targets.get(key);
      return {
        id: key,
        kind: def.kind,
        skill: def.skill,
        title: target?.title ?? null,
        minutes: def.minutes,
        questionType: target?.questionType ?? def.questionType,
        done,
        href: locked || !target ? null : withRoad(target.href, key),
      };
    });
    return { ...stepRef(s.step), state: s.state, redo: s.redo, done: s.doneCount, total: s.total, minutes: minutesOf(s.step) + (s.keys.includes(DIAGNOSTIC_KEY) ? 10 : 0), items };
  });
}

/** Steps finished in a road unit, out of its 10 (the trophy is not counted). */
const stepsDoneOf = (segment: SegmentState) => segment.steps.slice(0, STEPS_PER_UNIT).filter((s) => s.state === "done").length;

function header(loaded: Loaded, progress: RoadProgress, words: number): RoadHeader {
  const { profile, bands, today, doneDays } = loaded;
  const current = progress.segments[progress.currentSegment];
  const unit = current.segment.unit;
  const milestone = milestoneOfUnit(unit);
  const stepsDone = (unit - 1) * STEPS_PER_UNIT + (current.segment.retry ? STEPS_PER_UNIT : stepsDoneOf(current));
  return {
    band: bands.overall,
    estimated: bands.estimated,
    target: profile.targetOverall,
    milestone,
    milestoneBand: milestoneTarget(milestone, profile.targetOverall),
    retrying: current.segment.retry != null,
    unit,
    units: UNITS,
    progress: Math.min(100, Math.round((stepsDone / (UNITS * STEPS_PER_UNIT)) * 100)),
    streak: streakOf(doneDays, today),
    todayDone: loaded.todayDone,
    last7: Array.from({ length: 7 }, (_, i) => doneDays.has(addDays(today, i - 6))),
    weekday: weekdayOf(today),
    bands: { r: bands.r.band, l: bands.l.band, w: bands.w.band, s: bands.s.band },
    targets: profile.targets,
    words,
    name: profile.name,
  };
}

export async function readRoad(ctx: UserContext): Promise<RoadView> {
  const loaded = await loadRoad(ctx);
  const progress = roadProgress(loaded.options);
  const current = progress.segments[progress.currentSegment];
  const words = await learnedWords(ctx);
  const units: RoadUnit[] = progress.segments.map((s, position) => {
    const index = s.segment.unit;
    const main = s.segment.retry ? null : questionTypeOfUnit(index);
    return {
      key: s.segment.key,
      index,
      tier: tierOfUnit(index),
      topic: UNIT_TOPICS[index - 1],
      state: unitState(position, progress.currentSegment),
      stepsDone: stepsDoneOf(s),
      grammar: s.segment.retry ? null : (grammarOfUnit(index)?.slug ?? null),
      questionType: main ? { skill: main.skill, slug: main.slug } : null,
      retry: s.segment.retry,
    };
  });
  const milestone = milestoneOfUnit(current.segment.unit);
  return {
    header: header(loaded, progress, words),
    units,
    current: { key: current.segment.key, index: current.segment.unit, steps: await stepViews(ctx, loaded, current) },
    milestones: MILESTONE_UNITS.map((unit, i) => ({
      m: i + 1,
      band: milestoneTarget(i + 1, loaded.profile.targetOverall),
      words: MILESTONE_WORDS[i],
      unit,
      current: i + 1 === milestone,
      passed: unit < loaded.options.startUnit || Boolean(loaded.options.milestones?.[i]?.passed),
    })),
    diagnostic: loaded.options.showDiagnostic,
  };
}

/** Steps of any road unit (`13`, `m1r1`): past units are all done, future units all locked (preview, no links). */
export async function readRoadUnit(ctx: UserContext, key: string): Promise<{ key: string; index: number; steps: RoadStep[] }> {
  const loaded = await loadRoad(ctx);
  const segment = roadProgress(loaded.options).segments.find((s) => s.segment.key === key);
  if (!segment) throw new NotFoundError("Unit not found");
  return { key, index: segment.segment.unit, steps: await stepViews(ctx, loaded, segment) };
}

export type RoadDoneResult = {
  key: string;
  step: StepRef;
  stepDone: number;
  stepTotal: number;
  stepComplete: boolean;
  /** The step this one opened (null when the step is not finished yet or it was the last). */
  opened: StepRef | null;
  unitComplete: boolean;
  /** First finished item of today → "Đạt mục tiêu hôm nay". */
  firstToday: boolean;
  alreadyDone: boolean;
  streak: number;
  titleKind: PlanKind | "diagnostic";
};

/** Saves one finished item; shared by the take screens and the milestone check. The step must be open. */
export async function finishRoadItem(ctx: UserContext, loaded: Loaded, key: string): Promise<RoadDoneResult> {
  // The placement check can be reported again after it was done or skipped: it counts once.
  const options: RoadOptions = key === DIAGNOSTIC_KEY ? { ...loaded.options, showDiagnostic: true } : loaded.options;
  const found = findStep(roadProgress(options), key);
  if (!found) throw new NotFoundError("Item not found");
  const before = found.step;
  if (before.state === "locked") throw new ConflictError("This step is locked");
  const kind: PlanKind | "diagnostic" = before.step.items.find((i) => i.key === key)?.kind ?? "diagnostic";

  const alreadyDone = found.segment.segment.unit < options.startUnit || options.done.has(key);
  if (!alreadyDone) {
    check(
      await ctx.db
        .from("road_item_progress")
        .upsert({ user_id: ctx.userId, program: "ielts", item_key: key, kind }, { onConflict: "user_id,program,item_key", ignoreDuplicates: true })
        .select("id"),
    );
  }
  const after = roadProgress({ ...options, done: new Set(options.done).add(key) });
  const step = findStep(after, key)!.step;
  const stepComplete = step.state === "done";
  const opened = stepComplete && !alreadyDone && after.current ? stepRef(after.current.step) : null;
  const streakDays = new Set(loaded.doneDays);
  if (!alreadyDone && key !== DIAGNOSTIC_KEY) streakDays.add(loaded.today);
  return {
    key,
    step: stepRef(step.step),
    stepDone: step.doneCount,
    stepTotal: step.total,
    stepComplete,
    opened,
    unitComplete: stepComplete && step.step.index >= STEPS_PER_UNIT,
    firstToday: !alreadyDone && key !== DIAGNOSTIC_KEY && loaded.todayDone === 0,
    alreadyDone,
    streak: streakOf(streakDays, loaded.today),
    titleKind: kind,
  };
}

/** Finishes one item (called by the result screen of a take screen opened with `?from=road&node=`). */
export async function markRoadItemDone(ctx: UserContext, key: string): Promise<RoadDoneResult> {
  const loaded = await loadRoad(ctx);
  const found = findStep(roadProgress({ ...loaded.options, showDiagnostic: true }), key);
  // Milestone checks are finished by grading the check (`runMilestoneCheck`), not by opening a screen.
  if (found?.step.step.items.some((i) => i.key === key && i.kind === "milestone_check")) throw new ConflictError("Milestone checks are finished by the check");
  return finishRoadItem(ctx, loaded, key);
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
