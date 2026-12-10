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
  | "writing_sentence"
  | "writing_paragraph"
  | "listening_graded"
  | "reading_graded"
  | "foundation_check"
  | "question_type_lesson";

export type TemplateTask = readonly [kind: PlanKind, minutes: number];

type TierTemplate = {
  daily: TemplateTask[];
  mwf: TemplateTask[];
  tt: TemplateTask[];
  saturday: TemplateTask[];
  sunday: TemplateTask[];
};

export const WEEK_TEMPLATES: Record<Tier, TierTemplate> = {
  pre: {
    daily: [
      ["vocab_review", 15],
      ["vocab_new", 10],
      ["grammar", 25],
      ["pronunciation", 20],
    ],
    mwf: [
      ["shadowing", 15],
      ["listening_graded", 20],
      ["dictation", 15],
    ],
    tt: [
      ["reading_graded", 25],
      ["dictation", 15],
      ["speaking", 10],
    ],
    saturday: [
      ["reading_graded", 25],
      ["dictation", 15],
      ["speaking", 10],
    ],
    sunday: [
      ["grammar_check", 20],
      ["reading_graded", 15],
      ["listening_graded", 15],
    ],
  },
  foundation: {
    daily: [
      ["vocab_review", 15],
      ["vocab_new", 10],
      ["grammar", 20],
      ["speaking", 10],
    ],
    mwf: [
      ["listening_graded", 25],
      ["writing_sentence", 25],
      ["pronunciation", 15],
    ],
    tt: [
      ["reading_graded", 30],
      ["shadowing", 20],
      ["dictation", 15],
    ],
    saturday: [
      ["reading_graded", 30],
      ["shadowing", 20],
      ["dictation", 15],
    ],
    sunday: [["foundation_check", 60]],
  },
  format: {
    daily: [
      ["vocab_review", 15],
      ["speaking", 15],
      ["collocation", 10],
    ],
    mwf: [
      ["writing_t2", 40],
      ["listening", 30],
      ["error_log", 10],
    ],
    tt: [
      ["reading", 30],
      ["writing_t1", 30],
      ["grammar", 20],
    ],
    saturday: [
      ["reading", 30],
      ["listening", 30],
      ["shadowing", 20],
    ],
    sunday: [
      ["weekly_check", 70],
      ["error_log", 10],
    ],
  },
  precision: {
    daily: [
      ["vocab_review", 15],
      ["speaking", 20],
    ],
    mwf: [
      ["writing_t2", 40],
      ["listening", 30],
      ["rewrite", 15],
    ],
    tt: [
      ["reading", 40],
      ["writing_t1", 30],
      ["error_log", 15],
    ],
    saturday: [
      ["listening", 30],
      ["reading", 20],
      ["shadowing", 20],
      ["error_log", 15],
    ],
    sunday: [["weekly_check", 70]],
  },
};

export const SKILL_OF_KIND: Partial<Record<PlanKind, SkillCode>> = {
  reading: "r",
  reading_graded: "r",
  listening: "l",
  listening_graded: "l",
  writing_sentence: "w",
  writing_paragraph: "w",
  dictation: "l",
  writing_t1: "w",
  writing_t2: "w",
  rewrite: "w",
  speaking: "s",
  shadowing: "s",
  pronunciation: "s",
};

export const PRACTICE_KIND: Record<SkillCode, PlanKind> = { r: "reading", l: "listening", w: "writing_t2", s: "speaking" };

export const GRADED_PRACTICE_KIND: Record<SkillCode, PlanKind> = {
  r: "reading_graded",
  l: "listening_graded",
  w: "writing_sentence",
  s: "speaking",
};

export const GRADED_SWAP_KINDS: PlanKind[] = ["listening_graded", "reading_graded", "speaking", "writing_sentence", "writing_paragraph"];

export const AI_KINDS: PlanKind[] = ["writing_t1", "writing_t2", "speaking", "rewrite", "writing_sentence", "writing_paragraph"];

export const AVAILABLE_KINDS: PlanKind[] = [
  "vocab_review",
  "vocab_new",
  "grammar",
  "grammar_check",
  "reading",
  "listening",
  "dictation",
  "weekly_check",
  "milestone_check",
];

export const PRACTICE_SKILLS: SkillCode[] = ["r", "l"];

export const FALLBACK_KINDS: PlanKind[] = ["vocab_new", "dictation", "grammar"];

export const REST_ORDER = [5, 3, 1, 4];
