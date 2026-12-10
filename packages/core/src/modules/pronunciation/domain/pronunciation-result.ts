import { PASS_PERCENT, itemLabel, scorePercent } from "./grade";
import type { PronProgressRow } from "./path";
import { unitOfCode, type Content } from "./pronunciation-content";
import type { AttemptRow, ItemRow, Step } from "./pronunciation-types";

export type AttemptScore = {
  graded: { ref: string; index: number; answer: AttemptRow["answers"][string] | undefined }[];
  counted: number;
  correct: number;
  percent: number;
  passed: boolean;
};

export function scoreAttempt(row: AttemptRow): AttemptScore {
  const graded = row.item_refs.map((ref, index) => ({ ref, index, answer: row.answers[String(index)] }));
  const counted = graded.filter((entry) => !entry.answer || entry.answer.counted);
  const correct = counted.filter((entry) => entry.answer?.correct).length;
  const percent = scorePercent(correct, counted.length);
  return { graded, counted: counted.length, correct, percent, passed: percent >= PASS_PERCENT };
}

export type NewMistake = { item_ref: string; step_code: string; unit_no: number; label: string };

export function mistakeChanges(content: Content, row: AttemptRow): { fixed: string[]; wrong: NewMistake[] } {
  const fixed: string[] = [];
  const wrong: ItemRow[] = [];
  row.item_refs.forEach((ref, index) => {
    const answer = row.answers[String(index)];
    const item = content.items.get(ref);
    if (!item || (answer && !answer.counted)) return;
    if (answer?.correct) fixed.push(ref);
    else wrong.push(item);
  });
  return {
    fixed,
    wrong: wrong.map((item) => ({
      item_ref: item.id,
      step_code: item.step_code,
      unit_no: unitOfCode(item.step_code),
      label: itemLabel(item.body),
    })),
  };
}

export type StoredProgress = { best_percent: number; tries: number; passed_at: string | null };

export function progressAfterAttempt(old: StoredProgress | null, percent: number, passed: boolean, at: string) {
  return {
    best_percent: Math.max(old?.best_percent ?? 0, percent),
    last_percent: percent,
    tries: (old?.tries ?? 0) + 1,
    passed_at: old?.passed_at ?? (passed ? at : null),
  };
}

export function unitDoneOf(content: Content, step: Step, passed: boolean, progress: PronProgressRow[]) {
  const unitSteps = content.steps.filter((candidate) => candidate.unitNo === step.unitNo);
  const best = new Map(progress.map((row) => [row.step_code, row]));
  const unitPassed = unitSteps.every((candidate) => best.get(candidate.code)?.passed_at);
  if (!passed || step.kind !== "check" || !unitPassed) return null;
  return {
    unitNo: step.unitNo,
    steps: unitSteps.length,
    average: Math.round(unitSteps.reduce((sum, candidate) => sum + (best.get(candidate.code)?.best_percent ?? 0), 0) / unitSteps.length),
  };
}
