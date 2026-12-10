import { composeReview, pathOrder, reviewCardSteps, type PronStepState } from "./path";
import type { CardRow, ItemRow, PronPathStep, PronStepRef, Step, StepRow, UnitRow } from "./pronunciation-types";

export type Content = {
  units: UnitRow[];
  steps: Step[];
  byCode: Map<string, Step>;
  items: Map<string, ItemRow>;
  itemsByStep: Map<string, ItemRow[]>;
};

export type MistakeRow = {
  item_ref: string;
  step_code: string;
  unit_no: number;
  label: string;
  wrong_count: number;
  fixed_at: string | null;
};

const REVIEW_CARDS = 2;
const REVIEW_MIN_ITEMS = 8;

export function buildContent(units: UnitRow[], steps: StepRow[], items: ItemRow[]): Content {
  const ordered = pathOrder(steps.map((step) => ({ ...step, unitNo: step.unit_no, stepNo: step.step_no })));
  const itemsByStep = new Map<string, ItemRow[]>();
  for (const item of items) itemsByStep.set(item.step_code, [...(itemsByStep.get(item.step_code) ?? []), item]);
  return {
    units,
    steps: ordered,
    byCode: new Map(ordered.map((step) => [step.code, step])),
    items: new Map(items.map((item) => [item.id, item])),
    itemsByStep,
  };
}

export const refOf = (step: Step): PronStepRef => ({ code: step.code, unitNo: step.unitNo, no: step.stepNo, kind: step.kind });

export const unitOfCode = (code: string) => Number(code.slice(1, code.indexOf("-")));

export function pathStep(step: Step, status: { state: PronStepState; best: number | null; last: number | null } | undefined): PronPathStep {
  const review = step.kind === "review";
  return {
    ...refOf(step),
    titleVi: step.title_vi,
    titleEn: step.title_en,
    minutes: step.minutes,
    cardCount: review ? REVIEW_CARDS : step.cards.length,
    itemCount: review ? Math.max(REVIEW_MIN_ITEMS, step.item_count) : step.item_count,
    types: step.item_types,
    state: status?.state ?? "locked",
    best: status?.best ?? null,
    last: status?.last ?? null,
  };
}

export function reviewCards(content: Content, step: Step, mistakes: MistakeRow[]): CardRow[] {
  const learn = content.steps.filter((candidate) => candidate.unitNo === step.unitNo - 1 && candidate.kind === "learn");
  const codes = reviewCardSteps(
    learn.map((candidate) => candidate.code),
    mistakes.map((mistake) => mistake.step_code),
  );
  return codes.map((code) => content.byCode.get(code)?.cards[0]).filter((card): card is CardRow => Boolean(card));
}

export function itemsForRun(content: Content, step: Step, previousUnitMistakes: MistakeRow[]): string[] {
  const own = (content.itemsByStep.get(step.code) ?? []).map((item) => item.id);
  if (step.kind !== "review") return own;
  const mistakes = previousUnitMistakes.map((mistake) => mistake.item_ref).filter((ref) => content.items.has(ref));
  const unitCheck = content.steps.find((candidate) => candidate.unitNo === step.unitNo - 1 && candidate.kind === "check");
  const checkRefs = unitCheck ? (content.itemsByStep.get(unitCheck.code) ?? []).map((item) => item.id) : [];
  return composeReview(mistakes, own, checkRefs);
}
