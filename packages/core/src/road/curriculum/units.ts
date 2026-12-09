import type { Tier } from "../../plan/band";
import type { PlanKind } from "../../plan/week-template";

export const UNITS = 46;
export const STEPS_PER_UNIT = 10;
export const MILESTONE_UNITS = [12, 28, 37, 46] as const;
export const MILESTONE_BANDS = [5.0, 6.0, 6.5, 7.0] as const;

export const TIER_FIRST_UNIT: Record<Tier, number> = { pre: 1, foundation: 3, format: 13, precision: 29 };

export function startUnitFromSurvey(currentBand: number | null): number {
  if (currentBand == null || currentBand < 4) return 1;
  if (currentBand >= 6.5) return 38;
  if (currentBand >= 6) return 29;
  if (currentBand >= 5.5) return 21;
  if (currentBand >= 5) return 13;
  if (currentBand >= 4.5) return 7;
  return 3;
}

export function tierOfUnit(unit: number): Tier {
  return unit <= 2 ? "pre" : unit <= 12 ? "foundation" : unit <= 28 ? "format" : "precision";
}

export const UNIT_TOPICS = [
  "family",
  "daily-life",
  "education",
  "health",
  "work",
  "environment",
  "travel",
  "technology",
  "media",
  "city",
  "sports",
  "food",
  "housing",
  "shopping",
  "transport",
  "weather",
  "culture",
  "festivals",
  "hobbies",
  "arts",
  "history",
  "science",
  "space",
  "energy",
  "agriculture",
  "business",
  "money",
  "advertising",
  "government",
  "crime",
  "society",
  "globalisation",
  "language",
  "psychology",
  "medicine",
  "architecture",
  "population",
  "water",
  "wildlife",
  "climate",
  "future-transport",
  "ethics",
  "museums",
  "careers",
  "innovation",
  "mixed-review",
] as const;

export function milestoneOfUnit(unit: number): number {
  const index = MILESTONE_UNITS.findIndex((last) => unit <= last);
  return index < 0 ? MILESTONE_UNITS.length : index + 1;
}

export const FOUNDATION_GRAMMAR: readonly { slug: string; topics: readonly string[] }[] = [
  { slug: "word-classes", topics: ["adj-adv", "nouns", "sentence-types"] },
  { slug: "simple-tenses", topics: ["present-simple", "past-simple", "going-to-will", "present-tenses", "past-tenses"] },
  { slug: "continuous", topics: ["present-continuous", "present-tenses", "past-tenses"] },
  { slug: "perfect", topics: ["present-perfect", "past-perfect"] },
  { slug: "comparison", topics: ["comparatives", "comparing", "adj-adv"] },
  { slug: "conjunctions", topics: ["sentence-types", "cohesion"] },
  { slug: "relative", topics: ["relative", "complex"] },
  { slug: "passive", topics: ["passive", "academic-passive"] },
  { slug: "conditionals", topics: ["conditionals", "cond-adv"] },
  { slug: "complex", topics: ["complex", "verb-forms", "sentence-types"] },
];

export const grammarOfUnit = (unit: number) =>
  tierOfUnit(unit) === "foundation" ? FOUNDATION_GRAMMAR[unit - TIER_FIRST_UNIT.foundation] : null;

export type MainQuestionType = { skill: "reading" | "listening"; slug: string; types: readonly string[] };
export const MAIN_QUESTION_TYPES: readonly MainQuestionType[] = [
  { skill: "listening", slug: "form_completion", types: ["form_completion", "note_completion"] },
  { skill: "reading", slug: "true_false_not_given", types: ["true_false_not_given"] },
  { skill: "listening", slug: "multiple_choice", types: ["multiple_choice"] },
  { skill: "reading", slug: "matching_headings", types: ["matching_headings"] },
  { skill: "listening", slug: "map_labelling", types: ["map_labelling", "plan_labelling", "diagram_labelling"] },
  { skill: "reading", slug: "sentence_completion", types: ["sentence_completion", "summary_completion"] },
  { skill: "listening", slug: "matching", types: ["matching"] },
  { skill: "reading", slug: "multiple_choice", types: ["multiple_choice"] },
  { skill: "listening", slug: "sentence_completion", types: ["sentence_completion"] },
  { skill: "reading", slug: "yes_no_not_given", types: ["yes_no_not_given"] },
  { skill: "listening", slug: "table_completion", types: ["table_completion", "flow_chart_completion"] },
  { skill: "reading", slug: "matching_information", types: ["matching_information"] },
  { skill: "reading", slug: "table_completion", types: ["table_completion", "flow_chart_completion", "diagram_labelling"] },
  { skill: "reading", slug: "short_answer", types: ["short_answer"] },
  { skill: "listening", slug: "mixed", types: [] },
  { skill: "reading", slug: "mixed", types: [] },
];

export const questionTypeOfUnit = (unit: number) =>
  tierOfUnit(unit) === "format" ? MAIN_QUESTION_TYPES[unit - TIER_FIRST_UNIT.format] : null;

export const ROAD_ENABLED_KINDS: PlanKind[] = [
  "vocab_review",
  "vocab_new",
  "collocation",
  "grammar",
  "grammar_check",
  "reading",
  "listening",
  "dictation",
  "weekly_check",
  "writing_t1",
  "writing_t2",
  "speaking",
  "writing_sentence",
  "writing_paragraph",
  "milestone_check",
];

export const PENDING_SCREEN_KINDS: PlanKind[] = [
  "pronunciation",
  "listening_graded",
  "reading_graded",
  "foundation_check",
  "question_type_lesson",
];
