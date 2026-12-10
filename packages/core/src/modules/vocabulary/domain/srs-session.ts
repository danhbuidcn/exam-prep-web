import { pickDistractors, type ChoiceWord, type SrsDirection } from "../../study";

export type VocabMode = "recognition" | "production" | "mixed";
export type Exercise = "flip" | "choice" | "typing" | "sentence";
export const EXERCISES: Exercise[] = ["flip", "choice", "typing", "sentence"];

export interface SrsSettings {
  mode: VocabMode;
  batch: number;
  exercises: Exercise[];
}

export function exerciseFor(
  direction: SrsDirection,
  enabled: Exercise[],
  opts: { random?: boolean; canSentence?: boolean } = {},
): Exercise | null {
  const allowed = (
    direction === "recognition" ? ["choice", "flip"] : ["typing", "choice", "flip", ...(opts.canSentence ? ["sentence"] : [])]
  ) as Exercise[];
  const usable = allowed.filter((e) => enabled.includes(e));
  if (!usable.length) return null;
  return opts.random ? usable[Math.floor(Math.random() * usable.length)] : usable[0];
}

export const directionsOf = (mode: VocabMode): SrsDirection[] => (mode === "mixed" ? ["recognition", "production"] : [mode]);

export interface SessionWord {
  text: string;
  pos: string | null;
  cefr: string | null;
  ipaUs: string | null;
  definitionEn: string | null;
  exampleEn: string | null;
  meaningVi: string | null;
  variants: string[];
  hasEntry?: boolean;
  forms?: string[];
  collocations?: string[];
}

export interface SessionStep {
  key: string;
  userWordId: string;
  direction: SrsDirection | null;
  exercise: Exercise | "intro";
  isNew: boolean;
  word: SessionWord;
  choices?: string[];
  answer?: number;
  cloze?: string | null;
}

export function cloze(example: string | null, word: string, variants: string[]): string | null {
  if (!example) return null;
  for (const form of [word, ...variants].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(example)) return example.replace(re, "_____");
  }
  return null;
}

export function withChoices(step: SessionStep, target: ChoiceWord, pool: ChoiceWord[], seed: number): SessionStep {
  if (step.exercise !== "choice") return step;
  const wrong = pickDistractors(target, pool, 3, seed);
  const options = [target, ...wrong];
  const answer = seed % options.length;
  [options[0], options[answer]] = [options[answer], options[0]];
  const recognition = step.direction === "recognition";
  return {
    ...step,
    choices: options.map((o) => (recognition ? (o.meaningVi ?? "") : o.lemma)),
    answer,
    cloze: recognition ? null : cloze(step.word.exampleEn, step.word.text, [...step.word.variants, ...(step.word.forms ?? [])]),
  };
}
