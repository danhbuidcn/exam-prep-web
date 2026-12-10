import type { BandInput, SkillCode } from "../domain/band";
import {
  bandInputOf,
  gradedPointOf,
  placementOf,
  planProfileOf,
  type GradedPoint,
  type PlacementResult,
  type PlanProfile,
} from "../domain/plan-profile";
import type { PlanPorts } from "./plan-ports";

export async function readPlanProfile(ports: PlanPorts): Promise<PlanProfile> {
  return planProfileOf(await ports.store.profileRows(ports.userId));
}

export async function readGradedBands(ports: PlanPorts, since?: string): Promise<GradedPoint[]> {
  return (await ports.store.gradedAttempts(since)).map(gradedPointOf);
}

export async function readPlacement(ports: PlanPorts): Promise<PlacementResult | null> {
  return placementOf(await ports.store.placementAttempts());
}

export async function readBandInput(
  ports: PlanPorts,
  profile: PlanProfile,
): Promise<{ input: BandInput; gradedCount: Record<SkillCode, number> }> {
  const [graded, placement] = await Promise.all([readGradedBands(ports), readPlacement(ports)]);
  return bandInputOf(graded, placement, profile);
}
