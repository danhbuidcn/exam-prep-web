import { type PronAnswer, type PronItem, type PronItemType, type PronItemView } from "./grade";
import { type PronStepKind, type PronStepState } from "./path";

export type CardRow = {
  heading: string;
  body?: string;
  split?: [string, string][];
  examples: { word: string; ipa: string; note?: string; audio_path?: string | null }[];
};
export type UnitRow = { id: string; unit_no: number; name_vi: string; name_en: string };
export type StepRow = {
  id: string;
  version: number;
  unit_no: number;
  step_no: number;
  code: string;
  kind: PronStepKind;
  title_vi: string;
  title_en: string;
  minutes: number;
  cards: CardRow[];
  item_types: PronItemType[];
  item_count: number;
};
export type ItemRow = {
  id: string;
  step_id: string;
  step_code: string;
  position: number;
  type: PronItemType;
  body: PronItem;
  audio_path: string | null;
};
export type Step = StepRow & { unitNo: number; stepNo: number };
export type StoredAnswer = { value: PronAnswer | { heard: string }; correct: boolean; counted: boolean };
export type AttemptRow = {
  id: string;
  step_ref: string;
  step_code: string;
  item_refs: string[];
  answers: Record<string, StoredAnswer>;
  percent: number | null;
  passed: boolean | null;
  finished_at: string | null;
};

export type PronCard = {
  heading: string;
  body?: string;
  split?: [string, string][];
  examples: { word: string; ipa: string; note?: string; audioUrl: string | null }[];
};
export type PronStepRef = { code: string; unitNo: number; no: number; kind: PronStepKind };
export type PronPathStep = PronStepRef & {
  titleVi: string;
  titleEn: string;
  minutes: number;
  cardCount: number;
  itemCount: number;
  types: PronItemType[];
  state: PronStepState;
  best: number | null;
  last: number | null;
};
export type PronPathUnit = {
  no: number;
  nameVi: string | null;
  nameEn: string | null;
  available: boolean;
  stepCount: number;
  done: number;
};
export type PronPathView = {
  units: PronPathUnit[];
  steps: PronPathStep[];
  current: string | null;
  header: { unitNo: number; stepNo: number; stepTotal: number; unitsDone: number; stepsDone: number; stepsTotal: number };
  mistakes: { count: number; labels: string[] };
};
export type PronStepView = PronPathStep & { unitNameVi: string; unitNameEn: string; cards: PronCard[]; next: PronStepRef | null };
export type PronLearnerItem = PronItemView & { index: number; audioUrl: string | null };
export type PronKey = { item: PronItem; audioUrl: string | null };
export type PronCheck = { correct: boolean; first: boolean; counted: boolean; item: PronItem; audioUrl: string | null };
export type PronSayCheck = PronCheck & { available: boolean; heard: string | null; score: number | null };
export type PronWrongItem = { index: number; item: PronItem; label: string; audioUrl: string | null };
export type PronResult = PronStepRef & {
  titleVi: string;
  titleEn: string;
  percent: number;
  passed: boolean;
  correct: number;
  counted: number;
  total: number;
  wrong: PronWrongItem[];
  opened: PronStepRef | null;
  next: PronStepRef | null;
  unitDone: { unitNo: number; average: number; steps: number } | null;
  hasCards: boolean;
};
