import type { AttemptAnswer } from "@exam-prep/shared";

export type Skill = "reading" | "listening";
export const SKILL_ORDER: Skill[] = ["reading", "listening"];
export const TESTLETS = 3;

export function skillAfter(skill: Skill, doneOfSkill: number, poolEnded = false): Skill | null {
  if (!poolEnded && doneOfSkill < TESTLETS) return skill;
  return SKILL_ORDER[SKILL_ORDER.indexOf(skill) + 1] ?? null;
}

export function answeredCount(answers: Record<string, AttemptAnswer>): number {
  return Object.values(answers).filter((a) => (Array.isArray(a.value) ? a.value.length > 0 : Boolean(a.value?.trim()))).length;
}
