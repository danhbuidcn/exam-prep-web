export const PRON_UNITS = 8;
export const PRON_PLANNED_STEPS = [7, 9, 10, 6, 7, 7, 7, 7] as const;

export type PronStepKind = "learn" | "review" | "check";
export type PronStepState = "done" | "current" | "locked";

export type PronStepInfo = { code: string; unitNo: number; stepNo: number; kind: PronStepKind };
export type PronProgressRow = { step_code: string; best_percent: number; last_percent: number; passed_at: string | null };

export type PronStepStatus = { state: PronStepState; best: number | null; last: number | null; passed: boolean };

export const pathOrder = <T extends PronStepInfo>(steps: T[]) => [...steps].sort((a, b) => a.unitNo - b.unitNo || a.stepNo - b.stepNo);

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

export function currentStep<T extends PronStepInfo>(steps: T[], states: Map<string, PronStepStatus>): T | null {
  return steps.find((s) => states.get(s.code)?.state === "current") ?? null;
}

export function nextStepOf<T extends PronStepInfo>(steps: T[], code: string): T | null {
  const i = steps.findIndex((s) => s.code === code);
  return i >= 0 ? (steps[i + 1] ?? null) : null;
}

export function unitStepCounts(steps: PronStepInfo[]): number[] {
  return Array.from({ length: PRON_UNITS }, (_, unit) => {
    const loaded = steps.filter((s) => s.unitNo === unit).length;
    return loaded || PRON_PLANNED_STEPS[unit];
  });
}

export function composeReview(mistakeRefs: string[], ownRefs: string[], checkRefs: string[], { min = 8, max = 10 } = {}): string[] {
  const out: string[] = [];
  for (const ref of mistakeRefs) if (out.length < max && !out.includes(ref)) out.push(ref);
  for (const ref of [...ownRefs, ...checkRefs]) if (out.length < min && !out.includes(ref)) out.push(ref);
  return out;
}

export function reviewCardSteps(learnCodes: string[], mistakeStepCodes: string[], count = 2): string[] {
  const tally = new Map<string, number>();
  for (const code of mistakeStepCodes) if (learnCodes.includes(code)) tally.set(code, (tally.get(code) ?? 0) + 1);
  const ranked = [...tally.entries()]
    .sort((a, b) => b[1] - a[1] || learnCodes.indexOf(a[0]) - learnCodes.indexOf(b[0]))
    .map(([code]) => code);
  for (const code of learnCodes) if (!ranked.includes(code)) ranked.push(code);
  return ranked.slice(0, count);
}
