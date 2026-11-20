// F6: the week template of each tier for 120 minutes a day, tasks in priority order.
import type { SkillCode, Tier } from "./band";

export type PlanKind =
  | "vocab_review"
  | "vocab_new"
  | "grammar"
  | "grammar_check"
  | "error_log"
  | "reading"
  | "listening"
  | "writing_t1"
  | "writing_t2"
  | "speaking"
  | "shadowing"
  | "pronunciation"
  | "dictation"
  | "rewrite"
  | "collocation"
  | "weekly_check"
  | "milestone_check"
  // Tiered road (F11 "Nội dung theo tầng") and the Pre-IELTS / Foundation weeks (F6).
  | "writing_sentence"
  | "writing_paragraph"
  | "listening_graded"
  | "reading_graded"
  | "foundation_check"
  | "question_type_lesson";

export type TemplateTask = readonly [kind: PlanKind, minutes: number];

type TierTemplate = {
  daily: TemplateTask[];
  /** Monday, Wednesday, Friday. */
  mwf: TemplateTask[];
  /** Tuesday, Thursday. */
  tt: TemplateTask[];
  saturday: TemplateTask[];
  /** Sunday also starts with vocabulary review. */
  sunday: TemplateTask[];
};

export const WEEK_TEMPLATES: Record<Tier, TierTemplate> = {
  pre: {
    daily: [["vocab_review", 15], ["vocab_new", 10], ["grammar", 25], ["shadowing", 20]],
    mwf: [["pronunciation", 15], ["listening", 20], ["dictation", 15]],
    tt: [["reading", 25], ["dictation", 15], ["speaking", 10]],
    saturday: [["reading", 25], ["dictation", 15], ["speaking", 10]],
    sunday: [["grammar_check", 20], ["reading", 15], ["listening", 15]],
  },
  foundation: {
    daily: [["vocab_review", 15], ["vocab_new", 10], ["grammar", 20], ["speaking", 10]],
    mwf: [["listening", 30], ["writing_t2", 35]],
    tt: [["reading", 30], ["shadowing", 20], ["dictation", 15]],
    saturday: [["reading", 30], ["shadowing", 20], ["dictation", 15]],
    sunday: [["weekly_check", 60]],
  },
  format: {
    daily: [["vocab_review", 15], ["speaking", 15], ["collocation", 10]],
    mwf: [["writing_t2", 40], ["listening", 30], ["error_log", 10]],
    tt: [["reading", 30], ["writing_t1", 30], ["grammar", 20]],
    saturday: [["reading", 30], ["listening", 30], ["shadowing", 20]],
    sunday: [["weekly_check", 70], ["error_log", 10]],
  },
  precision: {
    daily: [["vocab_review", 15], ["speaking", 20]],
    mwf: [["writing_t2", 40], ["listening", 30], ["rewrite", 15]],
    tt: [["reading", 40], ["writing_t1", 30], ["error_log", 15]],
    saturday: [["listening", 30], ["reading", 20], ["shadowing", 20], ["error_log", 15]],
    sunday: [["weekly_check", 70]],
  },
};

export const SKILL_OF_KIND: Partial<Record<PlanKind, SkillCode>> = {
  reading: "r",
  listening: "l",
  dictation: "l",
  writing_t1: "w",
  writing_t2: "w",
  rewrite: "w",
  speaking: "s",
  shadowing: "s",
  pronunciation: "s",
};

/** The main practice task of each skill (used when a task moves to the focus skill). */
export const PRACTICE_KIND: Record<SkillCode, PlanKind> = { r: "reading", l: "listening", w: "writing_t2", s: "speaking" };

/** Tasks graded by AI (at most 3 a day are required). */
export const AI_KINDS: PlanKind[] = ["writing_t1", "writing_t2", "speaking", "rewrite"];

/**
 * Tasks that have a screen and a way to tell they are done today. Writing, speaking (S4) and
 * shadowing, pronunciation (S6) come later; the error log has no "done" signal yet.
 */
export const AVAILABLE_KINDS: PlanKind[] = [
  "vocab_review", "vocab_new", "grammar", "grammar_check", "reading", "listening", "dictation", "weekly_check", "milestone_check",
];

/** Skills with practice screens; the focus skill is picked among these. */
export const PRACTICE_SKILLS: SkillCode[] = ["r", "l"];

/** "Always something to do": replacements tried in order for a task that has no screen yet. */
export const FALLBACK_KINDS: PlanKind[] = ["vocab_new", "dictation", "grammar"];

/** Rest days in the order they are taken when the learner studies fewer than 7 days (0 = Monday). */
export const REST_ORDER = [5, 3, 1, 4];
