import type { SkillCode, Tier } from "../../plan/band";
import type { PlanKind } from "../../plan/week-template";
import { MAIN_QUESTION_TYPES, ROAD_ENABLED_KINDS, STEPS_PER_UNIT, questionTypeOfUnit, tierOfUnit } from "./units";

/** Template kind: a plan kind, `practice` (the main question type of a format unit), `short` (sentence → paragraph writing). */
export type TemplateKind = PlanKind | "practice" | "short";
export type ItemTemplate = readonly [kind: TemplateKind, minutes: number];

// Learning steps 1–8 of each tier (mockup `road.js`, `TPL`). Pre-IELTS and precision repeat 3 patterns.
export const PRE: ItemTemplate[][] = [
  [["vocab_review", 10], ["vocab_new", 10], ["grammar", 20], ["pronunciation", 15]],
  [["vocab_review", 10], ["listening_graded", 20], ["dictation", 15], ["pronunciation", 15]],
  [["vocab_new", 10], ["reading_graded", 25], ["grammar", 20], ["pronunciation", 15]],
];
export const FOUNDATION: ItemTemplate[][] = [
  [["vocab_review", 10], ["vocab_new", 10], ["grammar", 20], ["pronunciation", 15]],
  [["vocab_review", 10], ["listening_graded", 25], ["short", 25]],
  [["vocab_new", 10], ["reading_graded", 30], ["dictation", 15], ["pronunciation", 15]],
  [["vocab_review", 10], ["grammar", 20], ["listening_graded", 25], ["short", 25]],
  [["vocab_new", 10], ["grammar", 20], ["dictation", 15], ["pronunciation", 15]],
  [["vocab_review", 10], ["reading_graded", 30], ["short", 25]],
  [["vocab_new", 10], ["grammar", 20], ["listening_graded", 25], ["pronunciation", 15]],
  [["vocab_review", 10], ["reading_graded", 30], ["dictation", 15], ["short", 25]],
];
export const FORMAT: ItemTemplate[][] = [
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
export const PRECISION: ItemTemplate[][] = [
  [["vocab_review", 10], ["reading", 40], ["writing_t2", 40]],
  [["vocab_review", 10], ["listening", 30], ["speaking", 20]],
  [["collocation", 10], ["writing_t1", 30], ["speaking", 20]],
];
export const REVIEW_STEP: Record<Tier, ItemTemplate[]> = {
  pre: [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]],
  foundation: [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]],
  format: [["vocab_review", 15], ["practice", 20], ["grammar_check", 20]],
  precision: [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]],
};
export const CHECK_STEP: Record<Tier, ItemTemplate[]> = {
  pre: [["vocab_review", 15], ["foundation_check", 45]],
  foundation: [["vocab_review", 15], ["foundation_check", 45]],
  format: [["vocab_review", 15], ["weekly_check", 60]],
  precision: [["vocab_review", 15], ["weekly_check", 60]],
};

export function learnTemplate(tier: Tier, index: number): ItemTemplate[] {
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
export const REPLACEMENTS: Partial<Record<PlanKind, PlanKind[]>> = {
  pronunciation: ["grammar", "dictation", "vocab_new"],
  listening_graded: ["dictation", "vocab_new", "grammar"],
  reading_graded: ["dictation", "vocab_new", "grammar"],
  foundation_check: ["grammar_check"],
};

/** Plan kind of one template entry, before any replacement. */
export function plannedKind(kind: TemplateKind, unit: number): PlanKind {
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

export const unitCache = new Map<number, readonly StepDef[]>();
/** The 10 steps of a unit (built once; do not mutate). */
export function stepsOf(unit: number): readonly StepDef[] {
  let steps = unitCache.get(unit);
  if (!steps) unitCache.set(unit, (steps = Array.from({ length: STEPS_PER_UNIT }, (_, i) => stepOf(unit, i + 1))));
  return steps;
}
