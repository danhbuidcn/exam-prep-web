import { AppError } from "@exam-prep/shared";
import type { PlanKind } from "../../study-plan";
import type { RoadPorts } from "./road-ports";
import { DIAGNOSTIC_KEY, STEPS_PER_UNIT } from "../domain/curriculum/index";
import { findStep, roadProgress, streakOf, type RoadOptions } from "../domain/progress";
import { loadRoad, stepRef } from "./load-road";
import { Loaded, StepRef } from "./road-types";

export type RoadDoneResult = {
  key: string;
  step: StepRef;
  stepDone: number;
  stepTotal: number;
  stepComplete: boolean;
  opened: StepRef | null;
  unitComplete: boolean;
  firstToday: boolean;
  alreadyDone: boolean;
  streak: number;
  titleKind: PlanKind | "diagnostic";
};

export async function finishRoadItem(ports: RoadPorts, loaded: Loaded, key: string): Promise<RoadDoneResult> {
  const options: RoadOptions = key === DIAGNOSTIC_KEY ? { ...loaded.options, showDiagnostic: true } : loaded.options;
  const found = findStep(roadProgress(options), key);
  if (!found) throw new AppError("item_not_found");
  const before = found.step;
  if (before.state === "locked") throw new AppError("step_locked");
  const kind: PlanKind | "diagnostic" = before.step.items.find((i) => i.key === key)?.kind ?? "diagnostic";

  const alreadyDone = found.segment.segment.unit < options.startUnit || options.done.has(key);
  if (!alreadyDone) {
    await ports.road.markDone(ports.userId, key, kind);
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

export async function markRoadItemDone(ports: RoadPorts, key: string): Promise<RoadDoneResult> {
  const loaded = await loadRoad(ports);
  const found = findStep(roadProgress({ ...loaded.options, showDiagnostic: true }), key);
  if (found?.step.step.items.some((i) => i.key === key && i.kind === "milestone_check")) throw new AppError("milestone_finished_by_check");
  return finishRoadItem(ports, loaded, key);
}

export async function isUnitItemDone(ports: RoadPorts, key: string): Promise<boolean> {
  const { options } = await loadRoad(ports);
  const found = findStep(roadProgress(options), key);
  return options.done.has(key) || Boolean(found && found.segment.segment.unit < options.startUnit);
}

export async function skipDiagnostic(ports: RoadPorts): Promise<void> {
  await ports.road.markDone(ports.userId, DIAGNOSTIC_KEY, "diagnostic");
}
