import { SKILL_CODES, localDay } from "../../study";
import { predictBands, tierOf } from "../../study-plan";
import { DIAGNOSTIC_KEY, TIER_FIRST_UNIT, startUnitFromSurvey, type StepDef } from "../domain/curriculum/index";
import { type MilestoneRecord } from "../domain/progress";
import type { CheckRow } from "../domain/road-repository";
import type { RoadPorts } from "./road-ports";
import type { Loaded, StepRef } from "./road-types";

export const startUnitFor = (overall: number): number => TIER_FIRST_UNIT[tierOf(overall)];

export function milestoneRecords(rows: CheckRow[]): MilestoneRecord[] {
  return [1, 2, 3, 4].map((m) => {
    const own = rows.filter((r) => r.milestone === m).sort((a, b) => a.attempt - b.attempt);
    return {
      m,
      passed: own.some((r) => r.passed),
      failures: own.filter((r) => !r.passed).map((r) => ({ skills: r.focus_skills, words: r.words_missing > 0 })),
    };
  });
}

export async function loadRoad(ports: RoadPorts): Promise<Loaded & { checks: CheckRow[] }> {
  const profile = await ports.sources.planProfile();
  const today = localDay(ports.now(), profile.timezone);
  const [{ input }, placement, rows, checks] = await Promise.all([
    ports.sources.bandInput(profile),
    ports.sources.placement(),
    ports.road.doneItems(),
    ports.road.checks(),
  ]);
  const bands = predictBands(input);
  const done = new Set(rows.map((r) => r.item_key));
  if (placement) done.add(DIAGNOSTIC_KEY);

  const tested = SKILL_CODES.some((skill) => bands[skill].source === "diagnostic" || bands[skill].source === "graded");
  const known = tested || profile.currentBand != null;
  let startUnit = profile.roadStartUnit;
  if (!startUnit) {
    startUnit = tested ? startUnitFor(bands.overall) : startUnitFromSurvey(profile.currentBand);
    if (known) await ports.road.saveStartUnit(ports.userId, startUnit);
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
export const stepRef = (step: StepDef): StepRef => ({
  no: step.no,
  index: step.index,
  type: step.type,
  retryOf: step.retryOf,
  milestone: step.milestone,
});

export const milestoneHref = (m: number) => `/ielts/plan/milestone/${m}`;
