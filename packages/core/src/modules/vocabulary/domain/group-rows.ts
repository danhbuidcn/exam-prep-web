import { wordForms, type GroupType, type WordEntry } from "./word-entry";
import type { GroupWord } from "./group-types";

export type GroupRow = {
  id: string;
  slug: string;
  type: GroupType | null;
  cefr: string;
  topic: string;
  title_en: string;
  title_vi: string;
  sort_order: number;
  word_ids: string[];
  minutes: number | null;
  root_slug: string | null;
  root_part: string | null;
};
export type ProgressRow = { group_slug: string; first_try_correct: number; questions: number; words: number };

export const accuracyOf = (p: ProgressRow | undefined) =>
  p && p.questions > 0 ? Math.round((p.first_try_correct / p.questions) * 100) : null;

export function nextGroupOf<T extends { slug: string }>(ordered: T[], done: Set<string>): T | null {
  return ordered.find((g) => !done.has(g.slug)) ?? null;
}

export type EntryRow = {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  entry: WordEntry | null;
};

export function toGroupWord(r: EntryRow): GroupWord {
  const entry = r.entry as WordEntry;
  return {
    id: r.id,
    lemma: r.lemma,
    pos: r.pos,
    cefr: r.cefr,
    ipaUk: entry.ipa_uk ?? r.ipa_uk,
    ipaUs: entry.ipa_us ?? r.ipa_us,
    forms: wordForms(r.lemma, r.pos, entry.forms ?? []),
    entry,
  };
}
