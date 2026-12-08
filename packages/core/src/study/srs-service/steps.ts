import { contentDb } from "../../content/client";
import { pickDistractors, type ChoiceWord } from "../session";
import { type SrsDirection } from "../srs";
import { toLibraryWord, type LibraryWord } from "../vocab-service";
import { check } from "../../db/check";
import { Exercise } from "./settings";

export interface SessionWord {
  text: string;
  pos: string | null;
  cefr: string | null;
  ipaUs: string | null;
  definitionEn: string | null;
  exampleEn: string | null;
  meaningVi: string | null;
  variants: string[];
  /** F9 words with an entry: context sentence is the example (shown in bold on Recognition cards), plus a peek after each answer. */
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
  /** Multiple choice: 4 options (meanings for recognition, words for production) and the right index. */
  choices?: string[];
  answer?: number;
  /** Production choice: example sentence with the word blanked, when the example contains it. */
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

export async function distractorPool(words: LibraryWord[]): Promise<ChoiceWord[]> {
  const pos = [...new Set(words.map((w) => w.pos).filter(Boolean))];
  const rows = check<Parameters<typeof toLibraryWord>[0][]>(
    await contentDb()
      .from("words")
      .select("id, lemma, pos, cefr, ipa_us, definition_en, example_en, meaning_vi, topic, variants")
      .is("archived_at", null)
      .not("meaning_vi", "is", null)
      .in("pos", pos.length ? pos : ["noun"])
      .order("ngsl_rank", { ascending: true, nullsFirst: false })
      .limit(600) as never,
  );
  return rows.map(toLibraryWord).map((w) => ({ id: w.id, lemma: w.lemma, pos: w.pos, cefr: w.cefr, meaningVi: w.meaningVi }));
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
    choices: options.map((o) => (recognition ? o.meaningVi ?? "" : o.lemma)),
    answer,
    cloze: recognition ? null : cloze(step.word.exampleEn, step.word.text, [...step.word.variants, ...(step.word.forms ?? [])]),
  };
}
