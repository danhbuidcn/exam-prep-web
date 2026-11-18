import type { AttemptAnswer } from "@exam-prep/shared";

export type Skill = "reading" | "listening";
export const SKILL_ORDER: Skill[] = ["reading", "listening"];
export const TESTLETS = 3;

/** The skill to ask for after a testlet of `skill` (n testlets of it done), or after its pool ran out; null = finished. */
export function skillAfter(skill: Skill, doneOfSkill: number, poolEnded = false): Skill | null {
  if (!poolEnded && doneOfSkill < TESTLETS) return skill;
  return SKILL_ORDER[SKILL_ORDER.indexOf(skill) + 1] ?? null;
}

/** Questions with a non-empty answer (blank = wrong, but at least 1 is needed to go on). */
export function answeredCount(answers: Record<string, AttemptAnswer>): number {
  return Object.values(answers).filter((a) => (Array.isArray(a.value) ? a.value.length > 0 : Boolean(a.value?.trim()))).length;
}
