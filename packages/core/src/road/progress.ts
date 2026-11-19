// F11: the road state from the set of finished item keys. Pure functions, no database.
import { dayNumber } from "../progress/streak";
import { DIAGNOSTIC_KEY, STEPS_PER_UNIT, UNITS, stepOf, type StepDef } from "./curriculum";

export type StepState = "done" | "current" | "locked";
export type UnitState = "past" | "current" | "future";

export type RoadStepState = {
  step: StepDef;
  state: StepState;
  /** Item keys of the step, the placement check included when it is shown in this step. */
  keys: string[];
  doneCount: number;
  total: number;
};

export type RoadOptions = {
  startUnit: number;
  done: ReadonlySet<string>;
  /** Show "Kiểm tra đầu vào" in the first step of the start unit. */
  showDiagnostic: boolean;
};

/** Done keys of a step, counting the diagnostic as the first item of the start step. */
function keysOf(step: StepDef, options: RoadOptions): string[] {
  const keys = step.items.map((i) => i.key);
  return options.showDiagnostic && step.unit === options.startUnit && step.index === 1 ? [DIAGNOSTIC_KEY, ...keys] : keys;
}

/** Steps of one unit with their state. Units before the start unit count as done. */
export function unitSteps(unit: number, options: RoadOptions): RoadStepState[] {
  const current = currentStepNo(options);
  return Array.from({ length: STEPS_PER_UNIT }, (_, i) => {
    const step = stepOf(unit, i + 1);
    const keys = keysOf(step, options);
    const past = unit < options.startUnit;
    const doneCount = past ? keys.length : keys.filter((k) => options.done.has(k)).length;
    const state: StepState = past || (keys.length > 0 && doneCount === keys.length) ? "done" : step.no === current ? "current" : step.no > current ? "locked" : "current";
    return { step, state, keys, doneCount, total: keys.length };
  });
}

/** Number of the first step (from the start unit) that is not finished; one past the end when all are. */
export function currentStepNo(options: RoadOptions): number {
  for (let unit = options.startUnit; unit <= UNITS; unit++) {
    for (let index = 1; index <= STEPS_PER_UNIT; index++) {
      const step = stepOf(unit, index);
      const keys = keysOf(step, options);
      if (keys.some((k) => !options.done.has(k))) return step.no;
    }
  }
  return UNITS * STEPS_PER_UNIT + 1;
}

export const unitOfStepNo = (no: number) => Math.min(UNITS, Math.ceil(no / STEPS_PER_UNIT));

export function unitState(unit: number, currentUnit: number): UnitState {
  return unit < currentUnit ? "past" : unit === currentUnit ? "current" : "future";
}

/**
 * Consecutive days with at least one finished item. Today not reached yet → the run ending yesterday
 * still counts (the day is not over).
 */
export function streakOf(doneDays: ReadonlySet<string>, today: string): number {
  const n = dayNumber(today);
  const days = new Set([...doneDays].map(dayNumber));
  let cursor = days.has(n) ? n : n - 1;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}
