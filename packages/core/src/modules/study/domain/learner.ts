export type SkillCode = "r" | "l" | "w" | "s";
export const SKILL_CODES: SkillCode[] = ["r", "l", "w", "s"];
export type Tier = "pre" | "foundation" | "format" | "precision";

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
