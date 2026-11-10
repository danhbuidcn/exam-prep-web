// IELTS scoring (S2 F4). Pure functions shared by every sprint.

export type Skill = "listening" | "reading";
export type ReadingModule = "academic" | "general";

/** Lowest raw score for each band, highest band first. Below the last row the score hits the floor. */
type BandRow = readonly [minScore: number, band: number];

const LISTENING: readonly BandRow[] = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]];
const READING_ACADEMIC: readonly BandRow[] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5]];
const READING_GENERAL: readonly BandRow[] = [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5]];

const FLOOR = { listening: 3.5, "reading-academic": 3, "reading-general": 3 } as const;

export function roundBand(x: number): number {
  return Math.floor(x * 2 + 0.5) / 2;
}

/** Band for a full 40-question test. `isFloor` = the score fell into the lowest row ("≤ band"). */
export function bandForRawScore(skill: Skill, module: ReadingModule | null, raw: number): { band: number; isFloor: boolean } {
  if (!Number.isInteger(raw) || raw < 0 || raw > 40) throw new RangeError("Raw score must be a whole number from 0 to 40");
  if (skill === "reading" && !module) throw new Error("Reading needs a module (academic or general)");
  const table = skill === "listening" ? LISTENING : module === "general" ? READING_GENERAL : READING_ACADEMIC;
  const row = table.find(([min]) => raw >= min);
  if (row) return { band: row[1], isFloor: false };
  const floor = skill === "listening" ? FLOOR.listening : module === "general" ? FLOOR["reading-general"] : FLOOR["reading-academic"];
  return { band: floor, isFloor: true };
}

export type SkillBands = { listening?: number; reading?: number; writing?: number; speaking?: number };

/** Rounded mean of the four skills; null until all four exist. */
export function overallBand(bands: SkillBands): number | null {
  const { listening, reading, writing, speaking } = bands;
  if (listening === undefined || reading === undefined || writing === undefined || speaking === undefined) return null;
  return roundBand((listening + reading + writing + speaking) / 4);
}

export const writingBand = (task1: number, task2: number): number => roundBand((task1 + 2 * task2) / 3);

export function speakingBand(criteria: number[]): number {
  if (criteria.length !== 4) throw new Error("Speaking needs exactly 4 criteria");
  return roundBand(criteria.reduce((a, b) => a + b, 0) / 4);
}

export type Cefr = "C2" | "C1" | "B2" | "B1" | "A2" | "A1";

export function cefrForBand(band: number): Cefr {
  if (band >= 8.5) return "C2";
  if (band >= 7) return "C1";
  if (band >= 5.5) return "B2";
  if (band >= 4) return "B1";
  if (band >= 3) return "A2";
  return "A1";
}

const BAND_WORDS = ["intermittent", "intermittent", "intermittent", "extremely_limited", "limited", "modest", "competent", "good", "very_good", "expert"] as const;
export type BandWord = (typeof BAND_WORDS)[number];

/** Key of the description for a band (rounded down). The UI turns the key into words. */
export function describeBand(band: number): BandWord {
  return BAND_WORDS[Math.max(0, Math.min(9, Math.floor(band)))];
}

const edges = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
const normalize = (s: string): string => s.toLowerCase().replace(edges, "").replace(/\s+/g, " ").trim();

export type GradableQuestion = {
  /** One list per point available; each list holds every accepted spelling or letter. */
  answers: string[][];
  wordLimit?: number;
  selectCount?: number;
};

/** Points earned (0, 1, or up to selectCount for choose-N). */
export function gradeQuestion(q: GradableQuestion, given: string | string[] | undefined): number {
  if ((q.selectCount ?? 1) > 1) {
    const chosen = new Set((Array.isArray(given) ? given : []).map(normalize).filter(Boolean));
    let points = 0;
    for (const accepted of q.answers) {
      if (accepted.map(normalize).some((a) => chosen.has(a))) points += 1;
    }
    return points;
  }
  const text = normalize(typeof given === "string" ? given : "");
  if (!text) return 0;
  if (q.wordLimit !== undefined && text.split(" ").length > q.wordLimit) return 0;
  return q.answers.some((accepted) => accepted.map(normalize).includes(text)) ? 1 : 0;
}

/** XP per attempt: drill L 10, R 15; full L 40, R 55. */
export function xpForAttempt(skill: Skill, scope: "drill" | "full"): number {
  return scope === "full" ? (skill === "listening" ? 40 : 55) : skill === "listening" ? 10 : 15;
}
