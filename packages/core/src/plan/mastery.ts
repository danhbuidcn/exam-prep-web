// F7: Writing / Speaking task types learnt one at a time, at the band just above the current one.
import { roundHalf } from "./band";

export type MasteryGroup = "wt2" | "wt1_academic" | "wt1_general" | "sp2";

export const MASTERY_TYPES: Record<MasteryGroup, string[]> = {
  wt2: ["opinion", "discussion", "two_part", "adv_disadv", "problem_solution"],
  wt1_academic: ["line", "bar", "pie", "table", "process", "map", "mixed"],
  wt1_general: ["formal", "semi_formal", "informal"],
  sp2: ["person", "place", "object", "event", "activity"],
};

export const PASSES_TO_MASTER = 2;

export type GradedTask = { group: MasteryGroup; taskType: string; band: number; gradedAt: string };

export type MasteryState = {
  group: MasteryGroup;
  round: number;
  /** Band the learner must reach in this round. */
  band: number;
  /** Band before this round (round band − 0.5). */
  fromBand: number;
  types: { type: string; passes: number; status: "done" | "learning" | "locked" }[];
  current: string | null;
  reachedTarget: boolean;
};

/** Round-1 band = predicted band floored to 0.5, plus 0.5. */
export const firstRoundBand = (predicted: number) => Math.floor(predicted * 2) / 2 + 0.5;

/** Replays the graded tasks in order: 2 passes at the round band master a type; all mastered → next round +0.5. */
export function masteryOf(group: MasteryGroup, predicted: number, target: number, graded: GradedTask[]): MasteryState {
  const types = MASTERY_TYPES[group];
  let round = 1;
  let band = roundHalf(firstRoundBand(predicted));
  let passes = new Map<string, number>(types.map((t) => [t, 0]));
  const tasks = graded.filter((g) => g.group === group).sort((a, b) => a.gradedAt.localeCompare(b.gradedAt));
  for (const task of tasks) {
    if (band > target) break;
    const current = types.find((t) => passes.get(t)! < PASSES_TO_MASTER);
    if (task.taskType !== current || task.band < band) continue;
    passes.set(current, passes.get(current)! + 1);
    if (types.every((t) => passes.get(t)! >= PASSES_TO_MASTER)) {
      round += 1;
      band += 0.5;
      passes = new Map(types.map((t) => [t, 0]));
    }
  }
  const reachedTarget = band > target;
  const current = reachedTarget ? null : (types.find((t) => passes.get(t)! < PASSES_TO_MASTER) ?? null);
  return {
    group,
    round,
    band,
    fromBand: band - 0.5,
    current,
    reachedTarget,
    types: types.map((type) => {
      const count = passes.get(type)!;
      return { type, passes: count, status: count >= PASSES_TO_MASTER ? "done" : type === current ? "learning" : "locked" };
    }),
  };
}
