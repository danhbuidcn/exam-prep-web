import { masteryOf, type MasteryStatus } from "../../study";
import { contextSentence, firstSense, wordForms, type WordEntry } from "./word-entry";

export type WordKind = "word" | "collocation" | "phrasal";
export type WordSource =
  | "library"
  | "deck"
  | "group"
  | "reading"
  | "listening"
  | "writing"
  | "speaking"
  | "shadowing"
  | "dictation"
  | "manual"
  | "import"
  | "feedback"
  | "misses";

export const PAGE_SIZE = 30;

export interface LibraryWord {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  ipaUs: string | null;
  definitionEn: string | null;
  exampleEn: string | null;
  meaningVi: string | null;
  topic: string | null;
  variants: string[];
  hasEntry: boolean;
  collocations: string[];
  forms: string[];
}

export interface MyState {
  userWordId: string | null;
  status: MasteryStatus;
}

export type WordRow = {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  ipa_us: string | null;
  definition_en: string | null;
  example_en: string | null;
  meaning_vi: string | null;
  topic: string | null;
  variants: string[] | null;
  entry?: WordEntry | null;
};

export function toLibraryWord(r: WordRow): LibraryWord {
  const entry = r.entry ?? null;
  const sense = firstSense(entry);
  const forms = wordForms(r.lemma, r.pos, entry?.forms ?? []);
  return {
    id: r.id,
    lemma: r.lemma,
    pos: r.pos,
    cefr: r.cefr,
    ipaUs: r.ipa_us ?? entry?.ipa_us?.replace(/^\/|\/$/g, "") ?? null,
    definitionEn: r.definition_en ?? sense?.definition_en ?? null,
    exampleEn: r.example_en ?? (entry ? (contextSentence(entry, forms)?.en ?? sense?.examples?.[0]?.en ?? null) : null),
    meaningVi: r.meaning_vi ?? sense?.meaning_vi ?? null,
    topic: r.topic,
    variants: r.variants ?? [],
    hasEntry: Boolean(entry),
    collocations: entry?.collocations ?? [],
    forms: entry ? forms : [],
  };
}

export type MyWordRow = {
  id: string;
  kind: WordKind;
  content_ref: string | null;
  custom_text: string | null;
  custom_meaning_vi: string | null;
  source: WordSource;
  source_ref: string | null;
  source_title: string | null;
  contexts: string[];
  created_at: string;
  srs_cards: { state: string; scheduled_days: number; due: string }[];
};

export const stateOf = (states: Map<string, MyState>, id: string): MyState => states.get(id) ?? { userWordId: null, status: "new" };

export function hasMeaning(w: Pick<MyWordRow, "kind" | "content_ref" | "custom_meaning_vi">, library: Map<string, LibraryWord>): boolean {
  if (w.custom_meaning_vi) return true;
  if (!w.content_ref) return false;
  if (w.kind !== "word") return true;
  const lw = library.get(w.content_ref);
  return Boolean(lw && (lw.meaningVi || lw.definitionEn));
}

export interface SaveWordInput {
  kind: WordKind;
  contentRef?: string | null;
  text?: string | null;
  meaning?: string | null;
  source: WordSource;
  sourceRef?: string | null;
  sourceTitle?: string | null;
  context?: string | null;
}

export interface MyWord {
  id: string;
  kind: WordKind;
  contentRef: string | null;
  text: string;
  meaningVi: string | null;
  libraryMeaningVi: string | null;
  missingMeaning: boolean;
  source: WordSource;
  sourceRef: string | null;
  sourceTitle: string | null;
  nextDue: string | null;
  status: MasteryStatus;
  createdAt: string;
}

export type LibraryRef = { phrase: string; meaning_vi: string | null };

export function myWordOf(
  row: MyWordRow,
  words: Map<string, LibraryWord>,
  collocations: Map<string, LibraryRef>,
  phrasal: Map<string, LibraryRef>,
): MyWord {
  let text = row.custom_text ?? "";
  let libraryMeaning: string | null = null;
  if (row.content_ref) {
    const word = row.kind === "word" ? words.get(row.content_ref) : undefined;
    const ref =
      row.kind === "collocation" ? collocations.get(row.content_ref) : row.kind === "phrasal" ? phrasal.get(row.content_ref) : undefined;
    if (word) {
      text = word.lemma;
      libraryMeaning = word.meaningVi ?? word.definitionEn;
    } else if (ref) {
      text = ref.phrase;
      libraryMeaning = ref.meaning_vi;
    }
  }
  const meaning = row.custom_meaning_vi ?? libraryMeaning;
  const dues = row.srs_cards.map((card) => card.due).sort();
  return {
    id: row.id,
    kind: row.kind,
    contentRef: row.content_ref,
    text,
    meaningVi: meaning,
    libraryMeaningVi: libraryMeaning,
    missingMeaning: !meaning,
    source: row.source,
    sourceRef: row.source_ref,
    sourceTitle: row.source_title,
    nextDue: dues[0] ?? null,
    status: masteryOf(row.srs_cards),
    createdAt: row.created_at,
  };
}

export const myStatesOf = (rows: MyWordRow[]): Map<string, MyState> =>
  new Map(rows.filter((row) => row.content_ref).map((row) => [row.content_ref!, { userWordId: row.id, status: masteryOf(row.srs_cards) }]));
