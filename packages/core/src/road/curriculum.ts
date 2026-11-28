// F11: the learning road is built from this template; the database only keeps which items are done.
import type { SkillCode, Tier } from "../plan/band";
import type { PlanKind } from "../plan/week-template";

export const UNITS = 46;
export const STEPS_PER_UNIT = 10;
/** Last unit of each milestone (Mốc 1–4). */
export const MILESTONE_UNITS = [12, 28, 37, 46] as const;
export const MILESTONE_BANDS = [5.0, 6.0, 6.5, 7.0] as const;

/** First unit of each tier: pre-IELTS 1–2, foundation 3–12, format 13–28, precision 29–46. */
export const TIER_FIRST_UNIT: Record<Tier, number> = { pre: 1, foundation: 3, format: 13, precision: 29 };

/**
 * First unit for a self-reported band (survey): none or below 4.0 → 1, then 4.0 → 3, 4.5 → 7,
 * 5.0 → 13, 5.5 → 21, 6.0 → 29, 6.5 and up → 38 (same table as the demo `road.js`).
 */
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

/** Slug of the theme of each unit; the display names live in the web app's texts (`road.topic.<slug>`). */
export const UNIT_TOPICS = [
  "family", "daily-life", "education", "health", "work", "environment", "travel", "technology", "media", "city", "sports", "food",
  "housing", "shopping", "transport", "weather", "culture", "festivals", "hobbies", "arts", "history", "science", "space", "energy",
  "agriculture", "business", "money", "advertising", "government", "crime", "society", "globalisation", "language", "psychology",
  "medicine", "architecture", "population", "water", "wildlife", "climate", "future-transport", "ethics", "museums", "careers",
  "innovation", "mixed-review",
] as const;

export function milestoneOfUnit(unit: number): number {
  const index = MILESTONE_UNITS.findIndex((last) => unit <= last);
  return index < 0 ? MILESTONE_UNITS.length : index + 1;
}

/**
 * Grammar of each foundation unit (3 → 12, F11 "Ngữ pháp Nền tảng"). The slug names the text
 * (`road.grammar.<slug>`); `topics` are grammar topic slugs of the content, tried in order (the first one
 * with lessons wins, else the learner's next lesson).
 */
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

/** Grammar of a foundation unit (null outside units 3–12). */
export const grammarOfUnit = (unit: number) => (tierOfUnit(unit) === "foundation" ? FOUNDATION_GRAMMAR[unit - TIER_FIRST_UNIT.foundation] : null);

/**
 * Main question type of each format unit (13 → 28, F11 "Dạng đề chính Định dạng"). `slug` names the text
 * (`road.qtype.<slug>`); `types` are the question group types of the tests that count as this type
 * (empty = any type, the two mixed units).
 */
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

/** Main question type of a format unit (null outside units 13–28). */
export const questionTypeOfUnit = (unit: number) => (tierOfUnit(unit) === "format" ? MAIN_QUESTION_TYPES[unit - TIER_FIRST_UNIT.format] : null);

/** Kinds that have a screen. Every other kind of the templates is replaced in place (see `PENDING_SCREEN_KINDS`). */
export const ROAD_ENABLED_KINDS: PlanKind[] = [
  "vocab_review", "vocab_new", "collocation", "grammar", "grammar_check", "reading", "listening", "dictation", "weekly_check",
  "writing_t1", "writing_t2", "speaking", "writing_sentence", "writing_paragraph", "milestone_check",
];

/**
 * Kinds whose screen is not on main yet: pronunciation (F8), graded listening / reading, the foundation
 * unit check and the question type lesson. They keep their place in the step (so the item key stays the
 * same once the screen comes) and show a replacement meanwhile. Remove a kind here when its screen lands.
 */
export const PENDING_SCREEN_KINDS: PlanKind[] = ["pronunciation", "listening_graded", "reading_graded", "foundation_check", "question_type_lesson"];

/** Template kind: a plan kind, `practice` (the main question type of a format unit), `short` (sentence → paragraph writing). */
export type TemplateKind = PlanKind | "practice" | "short";
export type ItemTemplate = readonly [kind: TemplateKind, minutes: number];

// Learning steps 1–8 of each tier (mockup `road.js`, `TPL`). Pre-IELTS and precision repeat 3 patterns.
const PRE: ItemTemplate[][] = [
  [["vocab_review", 10], ["vocab_new", 10], ["grammar", 20], ["pronunciation", 15]],
  [["vocab_review", 10], ["listening_graded", 20], ["dictation", 15], ["pronunciation", 15]],
  [["vocab_new", 10], ["reading_graded", 25], ["grammar", 20], ["pronunciation", 15]],
];
const FOUNDATION: ItemTemplate[][] = [
  [["vocab_review", 10], ["vocab_new", 10], ["grammar", 20], ["pronunciation", 15]],
  [["vocab_review", 10], ["listening_graded", 25], ["short", 25]],
  [["vocab_new", 10], ["reading_graded", 30], ["dictation", 15], ["pronunciation", 15]],
  [["vocab_review", 10], ["grammar", 20], ["listening_graded", 25], ["short", 25]],
  [["vocab_new", 10], ["grammar", 20], ["dictation", 15], ["pronunciation", 15]],
  [["vocab_review", 10], ["reading_graded", 30], ["short", 25]],
  [["vocab_new", 10], ["grammar", 20], ["listening_graded", 25], ["pronunciation", 15]],
  [["vocab_review", 10], ["reading_graded", 30], ["dictation", 15], ["short", 25]],
];
const FORMAT: ItemTemplate[][] = [
  [["vocab_review", 15], ["question_type_lesson", 20], ["collocation", 10]],
  [["vocab_review", 15], ["practice", 30], ["grammar", 20]],
  [["collocation", 10], ["practice", 30], ["writing_t1", 30]],
  [["vocab_review", 15], ["practice", 30], ["writing_t2", 40]],
  [["collocation", 10], ["practice", 30], ["grammar", 20]],
  [["vocab_review", 15], ["practice", 30], ["writing_t1", 30]],
  [["collocation", 10], ["practice", 30], ["writing_t2", 40]],
  [["vocab_review", 15], ["practice", 30], ["writing_t2", 40]],
];
// Precision: timed tests, more Writing and Speaking (the two skills that hold the band back from 6.0).
const PRECISION: ItemTemplate[][] = [
  [["vocab_review", 10], ["reading", 40], ["writing_t2", 40]],
  [["vocab_review", 10], ["listening", 30], ["speaking", 20]],
  [["collocation", 10], ["writing_t1", 30], ["speaking", 20]],
];
const REVIEW_STEP: Record<Tier, ItemTemplate[]> = {
  pre: [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]],
  foundation: [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]],
  format: [["vocab_review", 15], ["practice", 20], ["grammar_check", 20]],
  precision: [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]],
};
const CHECK_STEP: Record<Tier, ItemTemplate[]> = {
  pre: [["vocab_review", 15], ["foundation_check", 45]],
  foundation: [["vocab_review", 15], ["foundation_check", 45]],
  format: [["vocab_review", 15], ["weekly_check", 60]],
  precision: [["vocab_review", 15], ["weekly_check", 60]],
};

function learnTemplate(tier: Tier, index: number): ItemTemplate[] {
  if (tier === "pre") return PRE[(index - 1) % PRE.length];
  if (tier === "foundation") return FOUNDATION[index - 1];
  if (tier === "format") return FORMAT[index - 1];
  return PRECISION[(index - 1) % PRECISION.length];
}

/** `milestone`: the trophy after the last unit of a milestone (Kiểm tra mốc). */
export type StepType = "learn" | "review" | "check" | "milestone";

export type ItemDef = {
  key: string;
  /** Kind shown and linked (the replacement while the planned kind has no screen). */
  kind: PlanKind;
  /** Kind of the template. */
  planned: PlanKind;
  skill: SkillCode | null;
  minutes: number;
  /** Main question type of the unit (format tier Reading / Listening items), `MAIN_QUESTION_TYPES` slug. */
  questionType: string | null;
};
export type StepDef = {
  /** Unit of the step (a retry unit belongs to the last unit of its milestone). */
  unit: number;
  index: number;
  /** Unique number of the step; also "Bước N" for the steps of the 46 units. */
  no: number;
  type: StepType;
  items: ItemDef[];
  /** Key of the road unit the step is shown in: `12`, or `m1r1` for a retry unit. */
  segment: string;
  /** Milestone of a retry unit step (Chặng Ôn luyện), else null. */
  retryOf: number | null;
  /** Milestone of the trophy step, else null. */
  milestone: number | null;
};

export const SKILL_OF_ROAD_KIND: Partial<Record<PlanKind, SkillCode>> = {
  reading: "r",
  reading_graded: "r",
  listening: "l",
  listening_graded: "l",
  dictation: "l",
  weekly_check: "r",
  writing_t1: "w",
  writing_t2: "w",
  writing_sentence: "w",
  writing_paragraph: "w",
  speaking: "s",
  pronunciation: "s",
};

export const itemKey = (unit: number, step: number, item: number) => `u${unit}s${step}i${item}`;
export const DIAGNOSTIC_KEY = "diag";
export const stepNo = (unit: number, index: number) => (unit - 1) * STEPS_PER_UNIT + index;

/** Writing in the foundation tier: sentences in units 3–7, a paragraph in 8–12. */
export const shortWritingKind = (unit: number): PlanKind => (unit <= 7 ? "writing_sentence" : "writing_paragraph");

/** Replacements tried in order for a kind with no screen, the first one not already in the step wins. */
const REPLACEMENTS: Partial<Record<PlanKind, PlanKind[]>> = {
  pronunciation: ["grammar", "dictation", "vocab_new"],
  listening_graded: ["dictation", "vocab_new", "grammar"],
  reading_graded: ["dictation", "vocab_new", "grammar"],
  foundation_check: ["grammar_check"],
};

/** Plan kind of one template entry, before any replacement. */
function plannedKind(kind: TemplateKind, unit: number): PlanKind {
  if (kind === "short") return shortWritingKind(unit);
  if (kind === "practice") return questionTypeOfUnit(unit)?.skill ?? "reading";
  return kind;
}

/** Items of a step: each template entry keeps its position (its key); kinds with no screen are replaced. */
export function buildItems(
  unit: number,
  index: number,
  templates: readonly ItemTemplate[],
  enabled: readonly PlanKind[] = ROAD_ENABLED_KINDS,
  keyOf: (item: number) => string = (item) => itemKey(unit, index, item),
): ItemDef[] {
  const main = questionTypeOfUnit(unit);
  const planned = templates.map(([kind]) => plannedKind(kind, unit));
  const kinds: PlanKind[] = [];
  planned.forEach((kind, i) => {
    if (enabled.includes(kind)) return kinds.push(kind);
    // The question type lesson becomes practice of the unit's main type.
    if (kind === "question_type_lesson" && main) return kinds.push(main.skill);
    const used = new Set([...kinds, ...planned.slice(i + 1)]);
    const options = (REPLACEMENTS[kind] ?? ["vocab_new"]).filter((k) => enabled.includes(k));
    kinds.push(options.find((k) => !used.has(k)) ?? options[0] ?? "vocab_new");
  });
  return templates.map(([, minutes], i) => {
    const kind = kinds[i];
    const typed = main && (kind === "reading" || kind === "listening") && kind === main.skill;
    return { key: keyOf(i + 1), kind, planned: planned[i], skill: SKILL_OF_ROAD_KIND[kind] ?? null, minutes, questionType: typed ? main.slug : null };
  });
}

/** Step `index` (1–10) of `unit`. */
export function stepOf(unit: number, index: number): StepDef {
  const type: StepType = index === STEPS_PER_UNIT ? "check" : index === STEPS_PER_UNIT - 1 ? "review" : "learn";
  const tier = tierOfUnit(unit);
  const templates = type === "check" ? CHECK_STEP[tier] : type === "review" ? REVIEW_STEP[tier] : learnTemplate(tier, index);
  return { unit, index, no: stepNo(unit, index), type, items: buildItems(unit, index, templates), segment: String(unit), retryOf: null, milestone: null };
}

const unitCache = new Map<number, readonly StepDef[]>();
/** The 10 steps of a unit (built once; do not mutate). */
export function stepsOf(unit: number): readonly StepDef[] {
  let steps = unitCache.get(unit);
  if (!steps) unitCache.set(unit, (steps = Array.from({ length: STEPS_PER_UNIT }, (_, i) => stepOf(unit, i + 1))));
  return steps;
}
