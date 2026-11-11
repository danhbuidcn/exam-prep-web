// F4: predicted band of each skill, and the study tier it puts the learner in.

export type SkillCode = "r" | "l" | "w" | "s";
export const SKILL_CODES: SkillCode[] = ["r", "l", "w", "s"];
export type Tier = "pre" | "foundation" | "format" | "precision";
/** Where a band came from: 1 graded work, 2 placement check, 3 self-reported, 4 default 3.0. */
export type BandSource = "graded" | "diagnostic" | "profile" | "default";

export const DEFAULT_BAND = 3.0;

/** Nearest 0.5. */
export const roundHalf = (n: number) => Math.round(n * 2) / 2;

/** IELTS overall rounding: .25 goes up to .5, .75 goes up to the next whole band. */
export function roundOverall(n: number): number {
  const whole = Math.floor(n);
  const fraction = n - whole + 1e-9;
  if (fraction >= 0.75) return whole + 1;
  if (fraction >= 0.25) return whole + 0.5;
  return whole;
}

export type BandInput = {
  /** Graded bands of each skill, newest first, placement checks excluded. */
  graded: Record<SkillCode, number[]>;
  /** Newest placement-check band of each skill, if any. */
  diagnostic: Partial<Record<SkillCode, number>>;
  /** `ielts_profiles.current_band`. */
  profileBand: number | null;
};

export type SkillBand = { band: number; source: BandSource };
export type PredictedBands = Record<SkillCode, SkillBand> & { overall: number; estimated: boolean };

export function predictBands(input: BandInput): PredictedBands {
  const skills = {} as Record<SkillCode, SkillBand>;
  for (const skill of SKILL_CODES) {
    const graded = input.graded[skill].slice(0, 5);
    if (graded.length) skills[skill] = { band: roundHalf(graded.reduce((a, b) => a + b, 0) / graded.length), source: "graded" };
    else if (input.diagnostic[skill] != null) skills[skill] = { band: input.diagnostic[skill]!, source: "diagnostic" };
    else if (input.profileBand != null) skills[skill] = { band: input.profileBand, source: "profile" };
    else skills[skill] = { band: DEFAULT_BAND, source: "default" };
  }
  const overall = roundOverall(SKILL_CODES.reduce((sum, s) => sum + skills[s].band, 0) / 4);
  return { ...skills, overall, estimated: SKILL_CODES.some((s) => skills[s].source !== "graded") };
}

export function tierOf(overall: number): Tier {
  if (overall < 3.5) return "pre";
  if (overall < 4.5) return "foundation";
  if (overall < 6) return "format";
  return "precision";
}
