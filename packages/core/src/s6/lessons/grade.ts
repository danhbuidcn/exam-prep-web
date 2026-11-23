// Local grading for lesson exercises (F5). Pure functions, no I/O.
import type { ChoiceExercise, DictationExercise, ShortExercise } from "./types";

export const DICTATION_PASS_PCT = 90;

/** Trim, lower case, drop punctuation, collapse spaces: "  Paraphrase!" → "paraphrase". */
export function normalizeAnswer(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const words = (text: string) => {
  const n = normalizeAnswer(text);
  return n ? n.split(" ") : [];
};

export function gradeChoice(ex: Pick<ChoiceExercise, "answer">, picked: number): boolean {
  return picked === ex.answer;
}

export function gradeShort(ex: Pick<ShortExercise, "accepted">, input: string): boolean {
  const got = normalizeAnswer(input);
  return got !== "" && ex.accepted.some((a) => normalizeAnswer(a) === got);
}

/** Share of target words found in order (longest common subsequence), 0–100. */
export function dictationScore(target: string, input: string): number {
  const a = words(target);
  const b = words(input);
  if (a.length === 0) return 0;
  const row = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(row[j], row[j - 1]);
      prev = tmp;
    }
  }
  return Math.round((row[b.length] / a.length) * 100);
}

export function gradeLessonDictation(ex: Pick<DictationExercise, "sentence">, input: string): { ok: boolean; pct: number } {
  const pct = dictationScore(ex.sentence, input);
  return { ok: pct >= DICTATION_PASS_PCT, pct };
}

export type AttemptState = "none" | "ok" | "hint" | "reveal";

/** Wrong once → hint, wrong twice → reveal (the step counts as done). `tries` = attempts before this one. */
export function attemptResult(tries: number, correct: boolean): { state: Exclude<AttemptState, "none">; tries: number } {
  const next = tries + 1;
  if (correct) return { state: "ok", tries: next };
  return { state: next >= 2 ? "reveal" : "hint", tries: next };
}

/** A step is finished once answered right or after the answer was shown. */
export const isStepDone = (state: AttemptState) => state === "ok" || state === "reveal";
