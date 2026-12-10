import type { PlanKind, Tier } from "../../../study";

export type TemplateKind = PlanKind | "practice" | "short";
export type ItemTemplate = readonly [kind: TemplateKind, minutes: number];

export const PRE: ItemTemplate[][] = [
  [
    ["vocab_review", 10],
    ["vocab_new", 10],
    ["grammar", 20],
    ["pronunciation", 15],
  ],
  [
    ["vocab_review", 10],
    ["listening_graded", 20],
    ["dictation", 15],
    ["pronunciation", 15],
  ],
  [
    ["vocab_new", 10],
    ["reading_graded", 25],
    ["grammar", 20],
    ["pronunciation", 15],
  ],
];
export const FOUNDATION: ItemTemplate[][] = [
  [
    ["vocab_review", 10],
    ["vocab_new", 10],
    ["grammar", 20],
    ["pronunciation", 15],
  ],
  [
    ["vocab_review", 10],
    ["listening_graded", 25],
    ["short", 25],
  ],
  [
    ["vocab_new", 10],
    ["reading_graded", 30],
    ["dictation", 15],
    ["pronunciation", 15],
  ],
  [
    ["vocab_review", 10],
    ["grammar", 20],
    ["listening_graded", 25],
    ["short", 25],
  ],
  [
    ["vocab_new", 10],
    ["grammar", 20],
    ["dictation", 15],
    ["pronunciation", 15],
  ],
  [
    ["vocab_review", 10],
    ["reading_graded", 30],
    ["short", 25],
  ],
  [
    ["vocab_new", 10],
    ["grammar", 20],
    ["listening_graded", 25],
    ["pronunciation", 15],
  ],
  [
    ["vocab_review", 10],
    ["reading_graded", 30],
    ["dictation", 15],
    ["short", 25],
  ],
];
export const FORMAT: ItemTemplate[][] = [
  [
    ["vocab_review", 15],
    ["question_type_lesson", 20],
    ["collocation", 10],
  ],
  [
    ["vocab_review", 15],
    ["practice", 30],
    ["grammar", 20],
  ],
  [
    ["collocation", 10],
    ["practice", 30],
    ["writing_t1", 30],
  ],
  [
    ["vocab_review", 15],
    ["practice", 30],
    ["writing_t2", 40],
  ],
  [
    ["collocation", 10],
    ["practice", 30],
    ["grammar", 20],
  ],
  [
    ["vocab_review", 15],
    ["practice", 30],
    ["writing_t1", 30],
  ],
  [
    ["collocation", 10],
    ["practice", 30],
    ["writing_t2", 40],
  ],
  [
    ["vocab_review", 15],
    ["practice", 30],
    ["writing_t2", 40],
  ],
];
export const PRECISION: ItemTemplate[][] = [
  [
    ["vocab_review", 10],
    ["reading", 40],
    ["writing_t2", 40],
  ],
  [
    ["vocab_review", 10],
    ["listening", 30],
    ["speaking", 20],
  ],
  [
    ["collocation", 10],
    ["writing_t1", 30],
    ["speaking", 20],
  ],
];
export const REVIEW_STEP: Record<Tier, ItemTemplate[]> = {
  pre: [
    ["vocab_review", 15],
    ["grammar_check", 20],
    ["dictation", 15],
  ],
  foundation: [
    ["vocab_review", 15],
    ["grammar_check", 20],
    ["dictation", 15],
  ],
  format: [
    ["vocab_review", 15],
    ["practice", 20],
    ["grammar_check", 20],
  ],
  precision: [
    ["vocab_review", 15],
    ["grammar_check", 20],
    ["dictation", 15],
  ],
};
export const CHECK_STEP: Record<Tier, ItemTemplate[]> = {
  pre: [
    ["vocab_review", 15],
    ["foundation_check", 45],
  ],
  foundation: [
    ["vocab_review", 15],
    ["foundation_check", 45],
  ],
  format: [
    ["vocab_review", 15],
    ["weekly_check", 60],
  ],
  precision: [
    ["vocab_review", 15],
    ["weekly_check", 60],
  ],
};

export function learnTemplate(tier: Tier, index: number): ItemTemplate[] {
  if (tier === "pre") return PRE[(index - 1) % PRE.length];
  if (tier === "foundation") return FOUNDATION[index - 1];
  if (tier === "format") return FORMAT[index - 1];
  return PRECISION[(index - 1) % PRECISION.length];
}
