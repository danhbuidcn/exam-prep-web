import { audioBeforeAnswer, itemForLearner } from "../domain/grade";
import { PRON_UNITS, currentStep, nextStepOf, stepStates, unitStepCounts } from "../domain/path";
import { pathStep, refOf, reviewCards } from "../domain/pronunciation-content";
import type { CardRow, ItemRow, PronCard, PronLearnerItem, PronPathUnit, PronPathView, PronStepView } from "../domain/pronunciation-types";
import { stepOrThrow, type PronunciationPorts } from "./pronunciation-ports";

const MISTAKE_LABELS = 6;

export async function readPronunciationPath(ports: PronunciationPorts): Promise<PronPathView> {
  const [content, progress, mistakes] = await Promise.all([
    ports.content.content(),
    ports.progress.list(ports.userId),
    ports.mistakes.open(ports.userId),
  ]);
  const states = stepStates(content.steps, progress);
  const counts = unitStepCounts(content.steps);
  const steps = content.steps.map((step) => pathStep(step, states.get(step.code)));
  const units: PronPathUnit[] = Array.from({ length: PRON_UNITS }, (_, no) => {
    const row = content.units.find((unit) => unit.unit_no === no);
    const mine = steps.filter((step) => step.unitNo === no);
    return {
      no,
      nameVi: row?.name_vi ?? null,
      nameEn: row?.name_en ?? null,
      available: mine.length > 0,
      stepCount: counts[no],
      done: mine.filter((step) => step.state === "done").length,
    };
  });
  const current = currentStep(content.steps, states);
  const waitingUnit = units.find((unit) => unit.done < unit.stepCount)?.no ?? PRON_UNITS;
  return {
    units,
    steps,
    current: current?.code ?? null,
    header: {
      unitNo: current?.unitNo ?? waitingUnit,
      stepNo: current?.stepNo ?? 0,
      stepTotal: counts[current?.unitNo ?? waitingUnit] ?? 0,
      unitsDone: units.filter((unit) => unit.available && unit.done === unit.stepCount).length,
      stepsDone: steps.filter((step) => step.state === "done").length,
      stepsTotal: counts.reduce((sum, count) => sum + count, 0),
    },
    mistakes: { count: mistakes.length, labels: [...new Set(mistakes.map((mistake) => mistake.label))].slice(0, MISTAKE_LABELS) },
  };
}

export async function nextPronunciationStep(ports: PronunciationPorts): Promise<{ code: string | null }> {
  const [content, progress] = await Promise.all([ports.content.content(), ports.progress.list(ports.userId)]);
  return { code: currentStep(content.steps, stepStates(content.steps, progress))?.code ?? null };
}

const cardsOf = (ports: PronunciationPorts, rows: CardRow[]): PronCard[] =>
  rows.map((card) => ({
    ...card,
    examples: card.examples.map(({ audio_path, ...example }) => ({ ...example, audioUrl: ports.content.audioUrl(audio_path) })),
  }));

export async function readPronunciationStep(ports: PronunciationPorts, code: string): Promise<PronStepView> {
  const { content, step } = await stepOrThrow(ports, code);
  const [progress, mistakes] = await Promise.all([
    ports.progress.list(ports.userId),
    step.kind === "review" ? ports.mistakes.open(ports.userId, step.unitNo - 1) : Promise.resolve([]),
  ]);
  const states = stepStates(content.steps, progress);
  const unit = content.units.find((candidate) => candidate.unit_no === step.unitNo);
  const next = nextStepOf(content.steps, code);
  return {
    ...pathStep(step, states.get(code)),
    unitNameVi: unit?.name_vi ?? "",
    unitNameEn: unit?.name_en ?? "",
    cards: cardsOf(ports, step.kind === "review" ? reviewCards(content, step, mistakes) : step.cards),
    next: next ? refOf(next) : null,
  };
}

export const learnerItem = (ports: PronunciationPorts, row: ItemRow, index: number): PronLearnerItem => ({
  ...itemForLearner(row.body),
  index,
  audioUrl: audioBeforeAnswer(row.type) ? ports.content.audioUrl(row.audio_path) : null,
});
