// F8: the pronunciation path without the database. Steps open one by one: a step opens when the step
// before it (across units) was passed with 80% or more. Units without content yet show as "coming".

export const PRON_UNITS = 8;
/** Planned steps per unit (spec F8): shown for units whose content is not loaded yet. */
export const PRON_PLANNED_STEPS = [7, 9, 10, 6, 7, 7, 7, 7] as const;

export type PronStepKind = "learn" | "review" | "check";
export type PronStepState = "done" | "current" | "locked";

export type PronStepInfo = { code: string; unitNo: number; stepNo: number; kind: PronStepKind };
export type PronProgressRow = { step_code: string; best_percent: number; last_percent: number; passed_at: string | null };

export type PronStepStatus = { state: PronStepState; best: number | null; last: number | null; passed: boolean };

/** Sorts steps in path order: unit, then step. */
export const pathOrder = <T extends PronStepInfo>(steps: T[]) => [...steps].sort((a, b) => a.unitNo - b.unitNo || a.stepNo - b.stepNo);

/** State of every step (by code). `steps` must be in path order. */
export function stepStates(steps: PronStepInfo[], progress: PronProgressRow[]): Map<string, PronStepStatus> {
  const byCode = new Map(progress.map((p) => [p.step_code, p]));
  const out = new Map<string, PronStepStatus>();
  let foundCurrent = false;
  for (const step of steps) {
    const row = byCode.get(step.code);
    const passed = Boolean(row?.passed_at);
    let state: PronStepState;
    if (passed && !foundCurrent) state = "done";
    else if (!foundCurrent) {
      state = "current";
      foundCurrent = true;
    } else state = passed ? "done" : "locked";
    out.set(step.code, { state, best: row?.best_percent ?? null, last: row?.last_percent ?? null, passed });
  }
  return out;
}

/** The step the learner is on (first one not passed), or null when every loaded step is passed. */
export function currentStep<T extends PronStepInfo>(steps: T[], states: Map<string, PronStepStatus>): T | null {
  return steps.find((s) => states.get(s.code)?.state === "current") ?? null;
}

/** The step after `code` in path order, or null at the end of what is loaded. */
export function nextStepOf<T extends PronStepInfo>(steps: T[], code: string): T | null {
  const i = steps.findIndex((s) => s.code === code);
  return i >= 0 ? (steps[i + 1] ?? null) : null;
}

/** Step counts per unit: the loaded steps, or the planned count for a unit without content. */
export function unitStepCounts(steps: PronStepInfo[]): number[] {
  return Array.from({ length: PRON_UNITS }, (_, unit) => {
    const loaded = steps.filter((s) => s.unitNo === unit).length;
    return loaded || PRON_PLANNED_STEPS[unit];
  });
}

/**
 * Items of a review step (first step of units 1–7): the learner's open mistakes from the unit before (newest
 * first, at most 10), then the step's own items, then the unit check of the unit before, until there are 8.
 */
export function composeReview(mistakeRefs: string[], ownRefs: string[], checkRefs: string[], { min = 8, max = 10 } = {}): string[] {
  const out: string[] = [];
  for (const ref of mistakeRefs) if (out.length < max && !out.includes(ref)) out.push(ref);
  for (const ref of [...ownRefs, ...checkRefs]) if (out.length < min && !out.includes(ref)) out.push(ref);
  return out;
}

/**
 * Which learn steps of the unit before the review reminds of (2 rule cards, the first card of each):
 * the steps with the most open mistakes, then the first learn steps.
 */
export function reviewCardSteps(learnCodes: string[], mistakeStepCodes: string[], count = 2): string[] {
  const tally = new Map<string, number>();
  for (const code of mistakeStepCodes) if (learnCodes.includes(code)) tally.set(code, (tally.get(code) ?? 0) + 1);
  const ranked = [...tally.entries()].sort((a, b) => b[1] - a[1] || learnCodes.indexOf(a[0]) - learnCodes.indexOf(b[0])).map(([code]) => code);
  for (const code of learnCodes) if (!ranked.includes(code)) ranked.push(code);
  return ranked.slice(0, count);
}
