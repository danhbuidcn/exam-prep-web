import type { SkillCode } from "../../../study";
import type { PlanKind } from "../../../study";
import { ROAD_ENABLED_KINDS, STEPS_PER_UNIT, questionTypeOfUnit, tierOfUnit } from "./units";
import { CHECK_STEP, ItemTemplate, REVIEW_STEP, TemplateKind, learnTemplate } from "./templates";
export type StepType = "learn" | "review" | "check" | "milestone";

export type ItemDef = {
  key: string;
  kind: PlanKind;
  planned: PlanKind;
  skill: SkillCode | null;
  minutes: number;
  questionType: string | null;
};
export type StepDef = {
  unit: number;
  index: number;
  no: number;
  type: StepType;
  items: ItemDef[];
  segment: string;
  retryOf: number | null;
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

export const shortWritingKind = (unit: number): PlanKind => (unit <= 7 ? "writing_sentence" : "writing_paragraph");

export const REPLACEMENTS: Partial<Record<PlanKind, PlanKind[]>> = {
  pronunciation: ["grammar", "dictation", "vocab_new"],
  listening_graded: ["dictation", "vocab_new", "grammar"],
  reading_graded: ["dictation", "vocab_new", "grammar"],
  foundation_check: ["grammar_check"],
};

export function plannedKind(kind: TemplateKind, unit: number): PlanKind {
  if (kind === "short") return shortWritingKind(unit);
  if (kind === "practice") return questionTypeOfUnit(unit)?.skill ?? "reading";
  return kind;
}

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
    if (kind === "question_type_lesson" && main) return kinds.push(main.skill);
    const used = new Set([...kinds, ...planned.slice(i + 1)]);
    const options = (REPLACEMENTS[kind] ?? ["vocab_new"]).filter((k) => enabled.includes(k));
    kinds.push(options.find((k) => !used.has(k)) ?? options[0] ?? "vocab_new");
  });
  return templates.map(([, minutes], i) => {
    const kind = kinds[i];
    const typed = main && (kind === "reading" || kind === "listening") && kind === main.skill;
    return {
      key: keyOf(i + 1),
      kind,
      planned: planned[i],
      skill: SKILL_OF_ROAD_KIND[kind] ?? null,
      minutes,
      questionType: typed ? main.slug : null,
    };
  });
}

export function stepOf(unit: number, index: number): StepDef {
  const type: StepType = index === STEPS_PER_UNIT ? "check" : index === STEPS_PER_UNIT - 1 ? "review" : "learn";
  const tier = tierOfUnit(unit);
  const templates = type === "check" ? CHECK_STEP[tier] : type === "review" ? REVIEW_STEP[tier] : learnTemplate(tier, index);
  return {
    unit,
    index,
    no: stepNo(unit, index),
    type,
    items: buildItems(unit, index, templates),
    segment: String(unit),
    retryOf: null,
    milestone: null,
  };
}

export const unitCache = new Map<number, readonly StepDef[]>();
export function stepsOf(unit: number): readonly StepDef[] {
  let steps = unitCache.get(unit);
  if (!steps) unitCache.set(unit, (steps = Array.from({ length: STEPS_PER_UNIT }, (_, i) => stepOf(unit, i + 1))));
  return steps;
}
