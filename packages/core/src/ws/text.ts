// S4 pure helpers: word count, sentences, IELTS band rounding, CEFR.

/** Words split on whitespace; only chunks with a letter or digit count ("well-known" = 1, "25%" = 1, "—" = 0). */
export function countWords(text: string): number {
  return (text.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Sentences in reading order (split after . ! ? followed by a space or line break). */
export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+(?=["“'(]?[\p{Lu}\p{N}])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** IELTS rounding to the nearest half band: .25 goes up to .5, .75 goes up to the next whole band. */
export function roundHalfBand(x: number): number {
  const clamped = Math.min(9, Math.max(0, x));
  return Math.floor(clamped * 2 + 0.5 + 1e-9) / 2;
}

/** Overall band of 4 criteria. */
export function criteriaBand(bands: number[]): number {
  return roundHalfBand(bands.reduce((a, b) => a + b, 0) / bands.length);
}

/** Writing band of a whole test: Task 2 counts twice. */
export function writingTestBand(task1: number, task2: number): number {
  return roundHalfBand((task1 + 2 * task2) / 3);
}

export function cefrFromBand(band: number): "A1" | "A2" | "B1" | "B2" | "C1" | "C2" {
  if (band >= 8.5) return "C2";
  if (band >= 7) return "C1";
  if (band >= 5.5) return "B2";
  if (band >= 4) return "B1";
  if (band >= 3) return "A2";
  return "A1";
}

/** Writing: below this many words the piece is not graded. Between floor and min it is graded with a penalty. */
export const WRITING_FLOOR: Record<1 | 2, number> = { 1: 75, 2: 125 };
export const WRITING_MIN: Record<1 | 2, number> = { 1: 150, 2: 250 };
export const WRITING_MINUTES: Record<1 | 2, number> = { 1: 20, 2: 40 };
/** Speaking: fewer words than this → "too short to grade". */
export const SPEAKING_MIN_WORDS = 5;
/** Longest recording per answer, seconds. */
export const SPEAKING_MAX_SECONDS: Record<1 | 2 | 3, number> = { 1: 30, 2: 120, 3: 60 };
