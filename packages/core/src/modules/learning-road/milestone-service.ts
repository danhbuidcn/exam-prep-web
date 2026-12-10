import { AppError } from "@exam-prep/shared";
import type { SkillCode, Tier } from "../study-plan";
import type { UserContext } from "../../platform/user-context";
import { MILESTONE_UNITS, UNITS, tierOfUnit, type StepDef } from "./curriculum/index";
import { evaluateMilestone, milestoneTarget, retrySegmentKey, type MilestoneEvaluation, type RetryFocus } from "./milestone";
import { roadProgress, type RoadProgress } from "./progress";
import {
  CHECK_COLS,
  finishRoadItem,
  learnedWords,
  loadRoad,
  milestoneRecords,
  stepRef,
  type CheckRow,
  type Loaded,
  type RoadDoneResult,
  type StepRef,
} from "./service/index";
import { check } from "../../platform/database/check-result";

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
  unit: number;
  nextUnit: number | null;
  next: { m: number; band: number; firstUnit: number; lastUnit: number; tier: Tier } | null;
  state: "locked" | "ready" | "passed";
  attempt: number;
  examDone: boolean;
  examHref: string;
  live: MilestoneEvaluation & { overall: number; bands: Record<SkillCode, number>; words: number; estimated: boolean };
  last: MilestoneCheckRecord | null;
  retry: { r: number; focus: RetryFocus; stepsDone: number } | null;
  step: StepRef | null;
  checkKey: string | null;
};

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

function checkStep(progress: RoadProgress, m: number, attempt: number) {
  const segmentKey = attempt === 1 ? String(MILESTONE_UNITS[m - 1]) : retrySegmentKey(m, attempt - 1);
  const position = progress.segments.findIndex((s) => s.segment.key === segmentKey);
  if (position < 0) return null;
  const segment = progress.segments[position];
  const index = segment.steps.findIndex((s) => s.step.items.some((i) => i.kind === "milestone_check"));
  const step = segment.steps[index];
  return { position, index, segment, step, key: step.step.items.find((i) => i.kind === "milestone_check")!.key };
}

function openedAt(loaded: Loaded, progress: RoadProgress, found: NonNullable<ReturnType<typeof checkStep>>): string {
  const previous: StepDef | undefined =
    found.index > 0 ? found.segment.steps[found.index - 1].step : progress.segments[found.position - 1]?.steps.at(-1)?.step;
  const times = (previous?.items ?? []).map((i) => loaded.doneAt.get(i.key)).filter((t): t is string => Boolean(t));
  return times.sort().at(-1) ?? new Date(0).toISOString();
}

async function examSince({ db }: UserContext, since: string): Promise<boolean> {
  const rows = check<{ id: string }[]>(
    await db
      .from("attempts")
      .select("id")
      .eq("mode", "exam")
      .eq("status", "submitted")
      .is("parent_id", null)
      .gte("submitted_at", since)
      .limit(1),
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
  const values = {
    overall: loaded.bands.overall,
    bands: { r: loaded.bands.r.band, l: loaded.bands.l.band, w: loaded.bands.w.band, s: loaded.bands.s.band },
    words,
  };
  const retrySegment =
    !passed && attempt > 1 ? progress.segments.find((s) => s.segment.retry?.m === m && s.segment.retry.r === attempt - 1) : undefined;
  return {
    m,
    unit,
    nextUnit: unit < UNITS ? unit + 1 : null,
    next:
      m < MILESTONE_UNITS.length
        ? {
            m: m + 1,
            band: milestoneTarget(m + 1, loaded.profile.targetOverall),
            firstUnit: unit + 1,
            lastUnit: MILESTONE_UNITS[m],
            tier: tierOfUnit(unit + 1),
          }
        : null,
    state: passed ? "passed" : ready ? "ready" : "locked",
    attempt,
    examDone: ready && found ? await examSince(ctx, openedAt(loaded, progress, found)) : false,
    examHref: EXAM_HREF,
    live: { ...evaluateMilestone(m, loaded.profile.targetOverall, values), ...values, estimated: loaded.bands.estimated },
    last: last ? recordOf(last) : null,
    retry: retrySegment?.segment.retry
      ? {
          r: retrySegment.segment.retry.r,
          focus: retrySegment.segment.retry.focus,
          stepsDone: retrySegment.steps.slice(0, 10).filter((s) => s.state === "done").length,
        }
      : null,
    step: found ? stepRef(found.step.step) : null,
    checkKey: found?.key ?? null,
  };
}

function milestoneNumber(m: number): number {
  if (!Number.isInteger(m) || m < 1 || m > MILESTONE_UNITS.length) throw new AppError("milestone_not_found");
  return m;
}

export async function readMilestone(ctx: UserContext, m: number): Promise<MilestoneView> {
  return build(ctx, await loadRoad(ctx), milestoneNumber(m));
}

export async function runMilestoneCheck(ctx: UserContext, m: number): Promise<{ view: MilestoneView; road: RoadDoneResult }> {
  const loaded = await loadRoad(ctx);
  const view = await build(ctx, loaded, milestoneNumber(m));
  if (view.state !== "ready") throw new AppError("milestone_check_not_open");
  if (!view.examDone) throw new AppError("exam_mode_test_required");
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
  if (inserted.error && (inserted.error as { code?: string }).code === "23505") throw new AppError("check_already_graded");
  const checks = [...loaded.checks, check<CheckRow>(inserted as never)];
  const graded = { ...loaded, checks, options: { ...loaded.options, milestones: milestoneRecords(checks) } };
  const road = await finishRoadItem(ctx, graded, view.checkKey!);
  return { view: await build(ctx, await loadRoad(ctx), m), road };
}
