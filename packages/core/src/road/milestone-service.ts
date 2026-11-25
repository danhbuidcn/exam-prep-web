// F11 Kiểm tra mốc: `/ielts/plan/milestone/[m]` shows the 3 conditions, sends the learner to an exam-mode test,
// grades the check once that test is done, and inserts a retry unit when it is not passed.
import { ConflictError, NotFoundError } from "../errors";
import type { SkillCode, Tier } from "../plan/band";
import type { UserContext } from "../user-context";
import { MILESTONE_UNITS, UNITS, tierOfUnit, type StepDef } from "./curriculum";
import { evaluateMilestone, milestoneTarget, retrySegmentKey, type MilestoneEvaluation, type RetryFocus } from "./milestone";
import { roadProgress, type RoadProgress } from "./progress";
import { CHECK_COLS, finishRoadItem, learnedWords, loadRoad, milestoneRecords, stepRef, type CheckRow, type Loaded, type RoadDoneResult, type StepRef } from "./service";

/** Where "Làm đề Chế độ thi" goes. */
export const EXAM_HREF = "/ielts/exam";

export type MilestoneCheckRecord = {
  attempt: number;
  passed: boolean;
  target: number;
  overall: number;
  bands: Record<SkillCode, number>;
  words: number;
  wordsNeeded: number;
  lowSkills: SkillCode[];
  focus: RetryFocus;
  wordsMissing: number;
  at: string;
};

export type MilestoneView = {
  m: number;
  /** Last unit of the milestone; the next milestone starts at `unit + 1` (null after the last one). */
  unit: number;
  nextUnit: number | null;
  /** The milestone a pass opens: its band, units and tier (null after the last one). */
  next: { m: number; band: number; firstUnit: number; lastUnit: number; tier: Tier } | null;
  /**
   * `locked`: the check is not open yet (units or the retry unit not finished) · `ready`: the trophy (or the check at the end of
   * the retry unit) is the current step · `passed`.
   */
  state: "locked" | "ready" | "passed";
  /** Number of the next check (1 = the trophy, 2 = after the first retry unit …). */
  attempt: number;
  /** An exam-mode test was finished since the check opened: the check can be graded. */
  examDone: boolean;
  examHref: string;
  /** The conditions right now (shown before the check is graded). */
  live: MilestoneEvaluation & { overall: number; bands: Record<SkillCode, number>; words: number; estimated: boolean };
  /** Latest graded check, null before the first one. */
  last: MilestoneCheckRecord | null;
  /** Retry unit inserted by the latest failed check, still to finish. */
  retry: { r: number; focus: RetryFocus; stepsDone: number } | null;
  /** The step holding the next check, and the key of its check item. */
  step: StepRef | null;
  checkKey: string | null;
};

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

const recordOf = (row: CheckRow): MilestoneCheckRecord => ({
  attempt: row.attempt,
  passed: row.passed,
  target: Number(row.target),
  overall: Number(row.overall),
  bands: row.bands,
  words: row.words,
  wordsNeeded: row.words_needed,
  lowSkills: row.low_skills,
  focus: { skills: row.focus_skills, words: row.words_missing > 0 },
  wordsMissing: row.words_missing,
  at: row.created_at,
});

/** The step holding check `attempt` of milestone `m`: the trophy, or step 10 of retry unit `attempt − 1`. */
function checkStep(progress: RoadProgress, m: number, attempt: number) {
  const segmentKey = attempt === 1 ? String(MILESTONE_UNITS[m - 1]) : retrySegmentKey(m, attempt - 1);
  const position = progress.segments.findIndex((s) => s.segment.key === segmentKey);
  if (position < 0) return null;
  const segment = progress.segments[position];
  const index = segment.steps.findIndex((s) => s.step.items.some((i) => i.kind === "milestone_check"));
  const step = segment.steps[index];
  return { position, index, segment, step, key: step.step.items.find((i) => i.kind === "milestone_check")!.key };
}

/** When the check step became current: the latest item of the step before it. */
function openedAt(loaded: Loaded, progress: RoadProgress, found: NonNullable<ReturnType<typeof checkStep>>): string {
  const previous: StepDef | undefined =
    found.index > 0 ? found.segment.steps[found.index - 1].step : progress.segments[found.position - 1]?.steps.at(-1)?.step;
  const times = (previous?.items ?? []).map((i) => loaded.doneAt.get(i.key)).filter((t): t is string => Boolean(t));
  return times.sort().at(-1) ?? new Date(0).toISOString();
}

async function examSince({ db }: UserContext, since: string): Promise<boolean> {
  const rows = check<{ id: string }[]>(
    await db.from("attempts").select("id").eq("mode", "exam").eq("status", "submitted").is("parent_id", null).gte("submitted_at", since).limit(1),
  );
  return rows.length > 0;
}

async function build(ctx: UserContext, loaded: Loaded & { checks: CheckRow[] }, m: number): Promise<MilestoneView> {
  const progress = roadProgress(loaded.options);
  const unit = MILESTONE_UNITS[m - 1];
  const own = loaded.checks.filter((c) => c.milestone === m).sort((a, b) => a.attempt - b.attempt);
  const last = own.at(-1) ?? null;
  const passed = own.some((c) => c.passed) || unit < loaded.options.startUnit;
  const attempt = own.length + 1;
  const found = passed ? null : checkStep(progress, m, attempt);
  const ready = found?.step.state === "current";
  const words = await learnedWords(ctx);
  const values = { overall: loaded.bands.overall, bands: { r: loaded.bands.r.band, l: loaded.bands.l.band, w: loaded.bands.w.band, s: loaded.bands.s.band }, words };
  const retrySegment = !passed && attempt > 1 ? progress.segments.find((s) => s.segment.retry?.m === m && s.segment.retry.r === attempt - 1) : undefined;
  return {
    m,
    unit,
    nextUnit: unit < UNITS ? unit + 1 : null,
    next: m < MILESTONE_UNITS.length ? { m: m + 1, band: milestoneTarget(m + 1, loaded.profile.targetOverall), firstUnit: unit + 1, lastUnit: MILESTONE_UNITS[m], tier: tierOfUnit(unit + 1) } : null,
    state: passed ? "passed" : ready ? "ready" : "locked",
    attempt,
    examDone: ready && found ? await examSince(ctx, openedAt(loaded, progress, found)) : false,
    examHref: EXAM_HREF,
    live: { ...evaluateMilestone(m, loaded.profile.targetOverall, values), ...values, estimated: loaded.bands.estimated },
    last: last ? recordOf(last) : null,
    retry: retrySegment?.segment.retry
      ? { r: retrySegment.segment.retry.r, focus: retrySegment.segment.retry.focus, stepsDone: retrySegment.steps.slice(0, 10).filter((s) => s.state === "done").length }
      : null,
    step: found ? stepRef(found.step.step) : null,
    checkKey: found?.key ?? null,
  };
}

function milestoneNumber(m: number): number {
  if (!Number.isInteger(m) || m < 1 || m > MILESTONE_UNITS.length) throw new NotFoundError("Milestone not found");
  return m;
}

export async function readMilestone(ctx: UserContext, m: number): Promise<MilestoneView> {
  return build(ctx, await loadRoad(ctx), milestoneNumber(m));
}

/**
 * Grades the check: needs the check step to be current and an exam-mode test finished since it opened. Saves the 3 conditions,
 * finishes the check item on the road (pass → the next unit opens; not passed → a retry unit is inserted after the milestone).
 */
export async function runMilestoneCheck(ctx: UserContext, m: number): Promise<{ view: MilestoneView; road: RoadDoneResult }> {
  const loaded = await loadRoad(ctx);
  const view = await build(ctx, loaded, milestoneNumber(m));
  if (view.state !== "ready") throw new ConflictError("This milestone check is not open");
  if (!view.examDone) throw new ConflictError("Finish an exam-mode test first");
  const { live } = view;
  const row = {
    user_id: ctx.userId,
    program: "ielts",
    milestone: m,
    attempt: view.attempt,
    passed: live.passed,
    target: live.target,
    overall: live.overall,
    bands: live.bands,
    words: live.words,
    words_needed: live.wordsNeeded,
    low_skills: live.lowSkills,
    focus_skills: live.focus.skills,
    words_missing: live.wordsMissing,
  };
  const inserted = await ctx.db.from("road_milestone_checks").insert(row).select(CHECK_COLS).single();
  // A second click while the first one was saving: the check is already graded.
  if (inserted.error && (inserted.error as { code?: string }).code === "23505") throw new ConflictError("This check is already graded");
  const checks = [...loaded.checks, check<CheckRow>(inserted as never)];
  const graded = { ...loaded, checks, options: { ...loaded.options, milestones: milestoneRecords(checks) } };
  const road = await finishRoadItem(ctx, graded, view.checkKey!);
  return { view: await build(ctx, await loadRoad(ctx), m), road };
}
