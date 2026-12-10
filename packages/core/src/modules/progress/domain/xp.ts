export type XpKind =
  | "listening_drill"
  | "reading_drill"
  | "listening_full"
  | "reading_full"
  | "rewrite_fixed"
  | "writing_submit"
  | "speaking_submit"
  | "rewrite_spoken"
  | "vocab_session"
  | "grammar_correct"
  | "shadow_sentence"
  | "toeic_writing"
  | "toeic_correct"
  | "dictation_sentence"
  | "lesson_done";

export const XP: Record<XpKind, number> = {
  listening_drill: 10,
  reading_drill: 15,
  listening_full: 40,
  reading_full: 55,
  rewrite_fixed: 10,
  writing_submit: 20,
  speaking_submit: 20,
  rewrite_spoken: 20,
  vocab_session: 25,
  grammar_correct: 10,
  shadow_sentence: 10,
  toeic_writing: 50,
  toeic_correct: 10,
  dictation_sentence: 10,
  lesson_done: 30,
};

const MAX_LEVEL = 99;
const XP_FACTOR = 7;

function xpForLevel(level: number): number {
  return XP_FACTOR * (level - 1) ** 2;
}

export function levelFromXp(total: number): { level: number; current: number; next: number } {
  const level = Math.min(MAX_LEVEL, Math.floor(Math.sqrt(Math.max(0, total) / XP_FACTOR)) + 1);
  const start = xpForLevel(level);
  return { level, current: total - start, next: xpForLevel(level + 1) - start };
}

export function testXpRef(testRef: string, parts: readonly number[] = []): string {
  return parts.length ? `test:${testRef}#${[...parts].sort((a, b) => a - b).join("")}` : `test:${testRef}`;
}

export class XpAlreadyAwarded extends Error {
  constructor() {
    super("xp_already_awarded");
  }
}
