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
 * Kinds that have a screen. Writing and speaking (S4) join the road at the integration step: add their
 * kinds here and to the templates below.
 */
export const ROAD_ENABLED_KINDS: PlanKind[] = ["vocab_review", "vocab_new", "collocation", "grammar", "grammar_check", "reading", "listening", "dictation", "weekly_check"];

export type ItemTemplate = readonly [kind: PlanKind, minutes: number];
type StepPattern = "a" | "b" | "c";

const PATTERNS: Record<Tier, Record<StepPattern, ItemTemplate[]>> = {
  pre: {
    a: [["vocab_review", 10], ["vocab_new", 10], ["grammar", 15]],
    b: [["vocab_review", 10], ["dictation", 15], ["grammar", 15]],
    c: [["vocab_new", 10], ["grammar", 15], ["dictation", 15]],
  },
  foundation: {
    a: [["vocab_review", 10], ["vocab_new", 10], ["listening", 30], ["grammar", 15]],
    b: [["vocab_review", 10], ["reading", 30], ["dictation", 15]],
    c: [["vocab_new", 10], ["grammar", 15], ["dictation", 15]],
  },
  format: {
    a: [["vocab_review", 10], ["listening", 30], ["reading", 30]],
    b: [["vocab_review", 10], ["reading", 30], ["grammar", 15], ["dictation", 15]],
    c: [["collocation", 10], ["listening", 30], ["grammar", 15]],
  },
  precision: {
    a: [["vocab_review", 10], ["reading", 40], ["listening", 30]],
    b: [["vocab_review", 10], ["listening", 30], ["reading", 40]],
    c: [["collocation", 10], ["grammar", 15], ["reading", 40]],
  },
};
const REVIEW_STEP: ItemTemplate[] = [["vocab_review", 15], ["grammar_check", 20], ["dictation", 15]];
const CHECK_STEP: ItemTemplate[] = [["vocab_review", 15], ["weekly_check", 60]];
const ORDER: StepPattern[] = ["a", "b", "c"];

export type StepType = "learn" | "review" | "check";

export type ItemDef = { key: string; kind: PlanKind; skill: SkillCode | null; minutes: number };
export type StepDef = { unit: number; index: number; no: number; type: StepType; items: ItemDef[] };

const SKILL: Partial<Record<PlanKind, SkillCode>> = { reading: "r", listening: "l", dictation: "l", weekly_check: "r" };

export const itemKey = (unit: number, step: number, item: number) => `u${unit}s${step}i${item}`;
export const DIAGNOSTIC_KEY = "diag";
export const stepNo = (unit: number, index: number) => (unit - 1) * STEPS_PER_UNIT + index;

/** Step `index` (1–10) of `unit`. */
export function stepOf(unit: number, index: number): StepDef {
  const type: StepType = index === STEPS_PER_UNIT ? "check" : index === STEPS_PER_UNIT - 1 ? "review" : "learn";
  const templates = type === "check" ? CHECK_STEP : type === "review" ? REVIEW_STEP : PATTERNS[tierOfUnit(unit)][ORDER[(index - 1) % 3]];
  const items = templates
    .filter(([kind]) => ROAD_ENABLED_KINDS.includes(kind))
    .map(([kind, minutes], i) => ({ key: itemKey(unit, index, i + 1), kind, skill: SKILL[kind] ?? null, minutes }));
  return { unit, index, no: stepNo(unit, index), type, items };
}

export const stepsOf = (unit: number): StepDef[] => Array.from({ length: STEPS_PER_UNIT }, (_, i) => stepOf(unit, i + 1));

const KEY = /^u(\d{1,2})s(\d{1,2})i(\d{1,2})$/;

/** The item a key names (null when no such item). `diag` is not part of the template. */
export function parseItemKey(key: string): { step: StepDef; item: ItemDef } | null {
  const m = KEY.exec(key);
  if (!m) return null;
  const unit = Number(m[1]);
  const index = Number(m[2]);
  if (unit < 1 || unit > UNITS || index < 1 || index > STEPS_PER_UNIT) return null;
  const step = stepOf(unit, index);
  const item = step.items.find((i) => i.key === key);
  return item ? { step, item } : null;
}
