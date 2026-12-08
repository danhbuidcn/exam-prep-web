import { ConflictError, NotFoundError } from "../../platform/errors";
import type { PlanKind } from "../../plan/week-template";
import type { UserContext } from "../../platform/user-context";
import { DIAGNOSTIC_KEY, STEPS_PER_UNIT } from "../curriculum";
import { findStep, roadProgress, streakOf, type RoadOptions } from "../progress";
import { check } from "../../platform/database/check-result";
import { loadRoad, stepRef } from "./load";
import { Loaded, StepRef } from "./types";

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

export async function finishRoadItem(ctx: UserContext, loaded: Loaded, key: string): Promise<RoadDoneResult> {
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

export async function markRoadItemDone(ctx: UserContext, key: string): Promise<RoadDoneResult> {
  const loaded = await loadRoad(ctx);
  const found = findStep(roadProgress({ ...loaded.options, showDiagnostic: true }), key);
  if (found?.step.step.items.some((i) => i.key === key && i.kind === "milestone_check")) throw new ConflictError("Milestone checks are finished by the check");
  return finishRoadItem(ctx, loaded, key);
}

export async function skipDiagnostic(ctx: UserContext): Promise<void> {
  check(
    await ctx.db
      .from("road_item_progress")
      .upsert({ user_id: ctx.userId, program: "ielts", item_key: DIAGNOSTIC_KEY, kind: "diagnostic" }, { onConflict: "user_id,program,item_key", ignoreDuplicates: true })
      .select("id"),
  );
}
