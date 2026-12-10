import { AppError } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { audioBeforeAnswer, itemForLearner } from "../grade";
import { composeReview, currentStep, nextStepOf, PRON_UNITS, reviewCardSteps, stepStates, unitStepCounts } from "../path";
import { Content, MistakeRow, audioUrl, cardsOf, content, openMistakes, pathStep, progressRows, refOf } from "./content";
import { CardRow, ItemRow, PronLearnerItem, PronPathUnit, PronPathView, PronStepView, Step } from "./types";

export async function readPronunciationPath(ctx: UserContext): Promise<PronPathView> {
  const [c, progress, mistakes] = await Promise.all([content(), progressRows(ctx), openMistakes(ctx)]);
  const states = stepStates(c.steps, progress);
  const counts = unitStepCounts(c.steps);
  const steps = c.steps.map((s) => pathStep(s, states.get(s.code)));
  const units: PronPathUnit[] = Array.from({ length: PRON_UNITS }, (_, no) => {
    const row = c.units.find((u) => u.unit_no === no);
    const mine = steps.filter((s) => s.unitNo === no);
    return {
      no,
      nameVi: row?.name_vi ?? null,
      nameEn: row?.name_en ?? null,
      available: mine.length > 0,
      stepCount: counts[no],
      done: mine.filter((s) => s.state === "done").length,
    };
  });
  const current = currentStep(c.steps, states);
  const stepsDone = steps.filter((s) => s.state === "done").length;
  const waitingUnit = units.find((u) => u.done < u.stepCount)?.no ?? PRON_UNITS;
  return {
    units,
    steps,
    current: current?.code ?? null,
    header: {
      unitNo: current?.unitNo ?? waitingUnit,
      stepNo: current?.stepNo ?? 0,
      stepTotal: counts[current?.unitNo ?? waitingUnit] ?? 0,
      unitsDone: units.filter((u) => u.available && u.done === u.stepCount).length,
      stepsDone,
      stepsTotal: counts.reduce((a, b) => a + b, 0),
    },
    mistakes: { count: mistakes.length, labels: [...new Set(mistakes.map((m) => m.label))].slice(0, 6) },
  };
}

export async function nextPronunciationStep(ctx: UserContext): Promise<{ code: string | null }> {
  const [c, progress] = await Promise.all([content(), progressRows(ctx)]);
  return { code: currentStep(c.steps, stepStates(c.steps, progress))?.code ?? null };
}

export async function stepOrThrow(code: string): Promise<{ c: Content; step: Step }> {
  const c = await content();
  const step = c.byCode.get(code);
  if (!step) throw new AppError("pronunciation_step_not_found");
  return { c, step };
}

export function reviewCards(c: Content, step: Step, mistakes: MistakeRow[]): CardRow[] {
  const learn = c.steps.filter((s) => s.unitNo === step.unitNo - 1 && s.kind === "learn");
  const codes = reviewCardSteps(
    learn.map((s) => s.code),
    mistakes.map((m) => m.step_code),
  );
  return codes.map((code) => c.byCode.get(code)?.cards[0]).filter((card): card is CardRow => Boolean(card));
}

export async function readPronunciationStep(ctx: UserContext, code: string): Promise<PronStepView> {
  const { c, step } = await stepOrThrow(code);
  const [progress, mistakes] = await Promise.all([
    progressRows(ctx),
    step.kind === "review" ? openMistakes(ctx, step.unitNo - 1) : Promise.resolve([]),
  ]);
  const states = stepStates(c.steps, progress);
  const unit = c.units.find((u) => u.unit_no === step.unitNo);
  const next = nextStepOf(c.steps, code);
  return {
    ...pathStep(step, states.get(code)),
    unitNameVi: unit?.name_vi ?? "",
    unitNameEn: unit?.name_en ?? "",
    cards: cardsOf(step.kind === "review" ? reviewCards(c, step, mistakes) : step.cards),
    next: next ? refOf(next) : null,
  };
}

export async function runItems(ctx: UserContext, c: Content, step: Step): Promise<string[]> {
  const own = (c.itemsByStep.get(step.code) ?? []).map((i) => i.id);
  if (step.kind !== "review") return own;
  const mistakes = (await openMistakes(ctx, step.unitNo - 1)).map((m) => m.item_ref).filter((ref) => c.items.has(ref));
  const unitCheck = c.steps.find((s) => s.unitNo === step.unitNo - 1 && s.kind === "check");
  const checkRefs = unitCheck ? (c.itemsByStep.get(unitCheck.code) ?? []).map((i) => i.id) : [];
  return composeReview(mistakes, own, checkRefs);
}

export const learnerItem = (row: ItemRow, index: number): PronLearnerItem => ({
  ...itemForLearner(row.body),
  index,
  audioUrl: audioBeforeAnswer(row.type) ? audioUrl(row.audio_path) : null,
});
