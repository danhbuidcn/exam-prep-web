export type TypeStat = { type: string; skill: "reading" | "listening"; questions: number; correct: number; seconds: number };

export const MIN_TYPE_QUESTIONS = 5;
export const RECENT_DAYS = 30;

export function weakestType(stats: TypeStat[], candidateTypes: string[]): string | null {
  const enough = stats.filter((s) => s.questions >= MIN_TYPE_QUESTIONS);
  if (enough.length)
    return [...enough].sort((a, b) => a.correct / a.questions - b.correct / b.questions || b.questions - a.questions)[0].type;
  const withErrors = stats.filter((s) => s.questions > s.correct);
  if (withErrors.length) return [...withErrors].sort((a, b) => b.questions - b.correct - (a.questions - a.correct))[0].type;
  const seen = new Set(stats.map((s) => s.type));
  return candidateTypes.find((t) => !seen.has(t)) ?? null;
}

export type PartCandidate = {
  testId: string;
  title: string;
  partNumber: number;
  types: Record<string, number>;
};

export function preferredPart(skill: "reading" | "listening", band: number): number[] {
  if (skill === "reading") return band < 4.5 ? [1] : band < 6 ? [2] : [3];
  return band < 4.5 ? [1] : band < 6 ? [2, 3] : [4];
}

export function pickPart(
  candidates: PartCandidate[],
  options: { lastDone: Map<string, string>; today: string; weakType: string | null; preferred: number[]; exclude: Set<string> },
): PartCandidate | null {
  const key = (c: PartCandidate) => `${c.testId}:${c.partNumber}`;
  const pool = candidates.filter((c) => !options.exclude.has(key(c)));
  if (!pool.length) return null;
  const cutoff = shiftDay(options.today, -RECENT_DAYS);
  const fresh = pool.filter((c) => !options.lastDone.has(key(c)) || options.lastDone.get(key(c))! < cutoff);
  if (!fresh.length) return [...pool].sort((a, b) => options.lastDone.get(key(a))!.localeCompare(options.lastDone.get(key(b))!))[0];
  const score = (c: PartCandidate) =>
    (options.weakType && c.types[options.weakType] ? 2 : 0) + (options.preferred.includes(c.partNumber) ? 1 : 0);
  return fresh.map((c, i) => ({ c, i, s: score(c) })).sort((a, b) => b.s - a.s || a.i - b.i)[0].c;
}

function shiftDay(day: string, days: number): string {
  const time = Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}
