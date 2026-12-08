import { localDay } from "../../progress/streak";
import { SKILL_CODES, predictBands, tierOf } from "../../plan/band";
import { readBandInput, readPlacement, readPlanProfile } from "../../plan/data";
import type { UserContext } from "../../user-context";
import { DIAGNOSTIC_KEY, TIER_FIRST_UNIT, startUnitFromSurvey, type StepDef } from "../curriculum";
import { type MilestoneRecord } from "../progress";
import { check } from "../../db/check";
import { CheckRow, Loaded, StepRef } from "./types";

export const CHECK_COLS = "milestone, attempt, passed, target, overall, bands, words, words_needed, low_skills, focus_skills, words_missing, created_at";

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

export const minutesOf = (step: StepDef) => step.items.reduce((sum, i) => sum + i.minutes, 0);
export const stepRef = (step: StepDef): StepRef => ({ no: step.no, index: step.index, type: step.type, retryOf: step.retryOf, milestone: step.milestone });

/** Words learned: words with an FSRS card in the Review state. */
export async function learnedWords(ctx: UserContext): Promise<number> {
  return Number(check<number>(await ctx.db.rpc("learned_word_count")) ?? 0);
}

/** The milestone result page: where the trophy (and the check at the end of a retry unit) leads. */
export const milestoneHref = (m: number) => `/ielts/plan/milestone/${m}`;
