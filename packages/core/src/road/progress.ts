// F11: the road state from the set of finished item keys and the milestone checks. Pure functions, no database.
import { dayNumber } from "../progress/streak";
import { DIAGNOSTIC_KEY, MILESTONE_UNITS, UNITS, stepsOf, type StepDef } from "./curriculum";
import { milestoneStep, retrySegmentKey, retryStepsOf, type RetryFocus } from "./milestone";

export type StepState = "done" | "current" | "locked";
export type UnitState = "past" | "current" | "future";

export type RoadStepState = {
  step: StepDef;
  state: StepState;
  /** Item keys of the step, the placement check included when it is shown in this step. */
  keys: string[];
  doneCount: number;
  total: number;
  /** Trophy of a milestone whose check was not passed yet: taken again at the end of the retry unit. */
  redo: boolean;
};

/** Checks of one milestone: `failures` in order (each inserted a retry unit), `passed` once one check passed. */
export type MilestoneRecord = { m: number; passed: boolean; failures: RetryFocus[] };

export type RoadOptions = {
  startUnit: number;
  done: ReadonlySet<string>;
  /** Show "Kiểm tra đầu vào" in the first step of the start unit. */
  showDiagnostic: boolean;
  milestones?: readonly MilestoneRecord[];
};

/** A road unit: one of the 46 units (the last one of a milestone ends with the trophy), or a retry unit. */
export type Segment = { key: string; unit: number; retry: { m: number; r: number; focus: RetryFocus } | null; steps: readonly StepDef[] };
export type SegmentState = { segment: Segment; steps: RoadStepState[] };
export type RoadProgress = {
  segments: SegmentState[];
  /** Position of the segment holding the current step (the last one when the road is finished). */
  currentSegment: number;
  /** The first step not finished, null when the whole road is. */
  current: RoadStepState | null;
};

const recordOf = (options: RoadOptions, m: number) => options.milestones?.find((r) => r.m === m);

export function roadSegments(options: RoadOptions): Segment[] {
  const out: Segment[] = [];
  for (let unit = 1; unit <= UNITS; unit++) {
    const m = MILESTONE_UNITS.indexOf(unit as (typeof MILESTONE_UNITS)[number]) + 1;
    out.push({ key: String(unit), unit, retry: null, steps: m ? [...stepsOf(unit), milestoneStep(m)] : stepsOf(unit) });
    if (!m) continue;
    (recordOf(options, m)?.failures ?? []).forEach((focus, i) => {
      out.push({ key: retrySegmentKey(m, i + 1), unit, retry: { m, r: i + 1, focus }, steps: retryStepsOf(m, i + 1, focus) });
    });
  }
  return out;
}

/** Item keys of a step, counting the diagnostic as the first item of the start step. */
function keysOf(step: StepDef, options: RoadOptions): string[] {
  const keys = step.items.map((i) => i.key);
  return options.showDiagnostic && step.retryOf == null && step.unit === options.startUnit && step.index === 1 ? [DIAGNOSTIC_KEY, ...keys] : keys;
}

/** Every road unit with the state of its steps. Units before the start unit count as done; the first unfinished step is current. */
export function roadProgress(options: RoadOptions): RoadProgress {
  let current: RoadStepState | null = null;
  let currentSegment = -1;
  const segments = roadSegments(options).map((segment, position) => ({
    segment,
    steps: segment.steps.map((step): RoadStepState => {
      const keys = keysOf(step, options);
      const past = segment.unit < options.startUnit;
      const doneCount = past ? keys.length : keys.filter((k) => options.done.has(k)).length;
      const finished = past || doneCount === keys.length;
      let state: StepState = finished ? "done" : "locked";
      const out: RoadStepState = { step, state, keys, doneCount, total: keys.length, redo: false };
      if (!finished && !current) {
        state = "current";
        current = out;
        currentSegment = position;
      }
      out.state = state;
      out.redo = step.milestone != null && !past && finished && !recordOf(options, step.milestone)?.passed;
      return out;
    }),
  }));
  return { segments, current, currentSegment: currentSegment < 0 ? segments.length - 1 : currentSegment };
}

export function unitState(position: number, currentPosition: number): UnitState {
  return position < currentPosition ? "past" : position === currentPosition ? "current" : "future";
}

/** The step holding `key` (the placement check sits in the first step of the start unit). */
export function findStep(progress: RoadProgress, key: string): { segment: SegmentState; step: RoadStepState } | null {
  for (const segment of progress.segments) {
    const step = segment.steps.find((s) => s.keys.includes(key));
    if (step) return { segment, step };
  }
  return null;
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
