export function countWords(text: string): number {
  return (text.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+(?=["“'(]?[\p{Lu}\p{N}])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function roundHalfBand(x: number): number {
  const clamped = Math.min(9, Math.max(0, x));
  return Math.floor(clamped * 2 + 0.5 + 1e-9) / 2;
}

export function criteriaBand(bands: number[]): number {
  return roundHalfBand(bands.reduce((a, b) => a + b, 0) / bands.length);
}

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

export const WRITING_FLOOR: Record<1 | 2, number> = { 1: 75, 2: 125 };
export const WRITING_MIN: Record<1 | 2, number> = { 1: 150, 2: 250 };
export const WRITING_MINUTES: Record<1 | 2, number> = { 1: 20, 2: 40 };
export const SPEAKING_MIN_WORDS = 5;
export const SPEAKING_MAX_SECONDS: Record<1 | 2 | 3, number> = { 1: 30, 2: 120, 3: 60 };
