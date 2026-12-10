import { roundHalf, roundOverall } from "./band";

export type Level = "easy" | "medium" | "hard";
export const LEVELS: Level[] = ["easy", "medium", "hard"];
export const TESTLETS_PER_SKILL = 3;

const BASE: Record<Level, number> = { easy: 2.5, medium: 4.0, hard: 5.5 };

export const testletBand = (level: Level, correctShare: number) => BASE[level] + 2 * correctShare;

export function nextLevel(level: Level, correctShare: number): Level {
  const index = LEVELS.indexOf(level);
  if (correctShare >= 0.7) return LEVELS[Math.min(2, index + 1)];
  if (correctShare <= 0.4) return LEVELS[Math.max(0, index - 1)];
  return level;
}

export function levelsFor(shares: number[]): Level[] {
  const levels: Level[] = ["medium"];
  for (const share of shares) levels.push(nextLevel(levels[levels.length - 1], share));
  return levels;
}

export function skillBand(bands: number[]): number | null {
  if (!bands.length) return null;
  const used = bands.length >= 3 ? bands.slice(1, 3) : bands.length === 2 ? bands.slice(1) : bands;
  return roundHalf(used.reduce((a, b) => a + b, 0) / used.length);
}

export function placementOverall(reading: number | null, listening: number | null): number | null {
  if (reading == null) return listening;
  if (listening == null) return reading;
  return roundOverall((reading + listening) / 2);
}

export function nearestLevel(wanted: Level, available: Level[]): Level | null {
  if (!available.length) return null;
  const index = LEVELS.indexOf(wanted);
  return [...available].sort(
    (a, b) => Math.abs(LEVELS.indexOf(a) - index) - Math.abs(LEVELS.indexOf(b) - index) || LEVELS.indexOf(a) - LEVELS.indexOf(b),
  )[0];
}
