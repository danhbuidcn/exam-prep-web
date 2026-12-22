import type { SrsCardState, SrsDirection } from "../../study";
import type { EntryRow, GroupRow, ProgressRow } from "./group-rows";
import type { MyWordRow, WordKind, WordRow, WordSource } from "./library-word";
import type { Exercise, VocabMode } from "./srs-session";

export type LibraryFilter = { q?: string; cefr?: string[]; topic?: string[]; offset?: number; limit?: number };
export type Deck = { id: string; slug: string; title: string; cefr: string; topic: string };
export type CollocationRow = { id: string; phrase: string; topic: string; meaning_vi: string; example: string; cefr: string };
export type PhrasalRow = {
  id: string;
  phrase: string;
  verb: string;
  particle: string;
  topic: string | null;
  pattern: string | null;
  type: string | null;
  register: string | null;
  formal_alt: string | null;
  band: number | null;
  freq_rank: number | null;
  senses: { definition_en?: string; meaning_vi?: string; example?: string }[] | null;
};
export type RootRow = {
  slug: string;
  form: string;
  alt: string;
  forms: string[];
  meaning_vi: string;
  cefr: string;
  origin_note_vi: string;
  word_ids: string[];
  affixes: { text: string; gloss_vi: string }[];
};
export type GroupFull = GroupRow & Record<string, unknown>;

export type WordLibrary = {
  wordsByIds(ids: string[]): Promise<WordRow[]>;
  search(filter: LibraryFilter, offset: number, limit: number): Promise<{ rows: WordRow[]; total: number }>;
  count(filter: LibraryFilter): Promise<number>;
  ids(filter: LibraryFilter, limit: number): Promise<string[]>;
  lookup(text: string): Promise<WordRow[]>;
  readyByLemmas(lemmas: string[]): Promise<WordRow[]>;
  idsMatching(text: string): Promise<string[]>;
  distractors(pos: string[]): Promise<WordRow[]>;
  decks(cefr?: string): Promise<Deck[]>;
  deckLinks(deckIds: string[]): Promise<{ deck_id: string; word_id: string }[]>;
  deckWords(deckId: string): Promise<{ word_id: string; sort_order: number }[]>;
  collocations(): Promise<CollocationRow[]>;
  collocationRefs(ids: string[]): Promise<{ id: string; phrase: string; meaning_vi: string | null }[]>;
  phrasalVerbs(): Promise<PhrasalRow[]>;
  phrasalRefs(ids: string[]): Promise<{ id: string; phrase: string; senses: { meaning_vi: string }[] | null }[]>;
  ideas(): Promise<Record<string, unknown>[]>;
  groups(): Promise<GroupRow[]>;
  group(slug: string): Promise<GroupFull | null>;
  groupOfWords(ids: string[]): Promise<{ slug: string; title_vi: string; title_en: string } | null>;
  entriesByIds(ids: string[]): Promise<EntryRow[]>;
  entriesByLemma(lemma: string): Promise<EntryRow[]>;
  wordsWithEntry(ids: string[]): Promise<EntryRow[]>;
  roots(): Promise<RootRow[]>;
  root(slug: string): Promise<RootRow | null>;
};

export type ExistingWord = { id: string; contexts: string[]; custom_meaning_vi: string | null };
export type NewUserWord = {
  kind: WordKind;
  content_ref: string | null;
  custom_text: string | null;
  custom_meaning_vi: string | null;
  source: WordSource;
  source_ref?: string | null;
  source_title?: string | null;
  contexts?: string[];
};

export type UserWordStore = {
  all(): Promise<MyWordRow[]>;
  byRefs(refs: string[]): Promise<MyWordRow[]>;
  findByRef(kind: WordKind, ref: string): Promise<ExistingWord | null>;
  findByText(kind: WordKind, text: string): Promise<ExistingWord | null>;
  update(id: string, patch: { contexts?: string[]; custom_meaning_vi?: string }): Promise<void>;
  insert(userId: string, word: NewUserWord): Promise<string>;
  insertMany(userId: string, words: NewUserWord[]): Promise<boolean>;
  setMeaning(id: string, meaning: string | null): Promise<boolean>;
  remove(id: string): Promise<boolean>;
  count(): Promise<number>;
  myIdeas(): Promise<{ id: string; idea_ref: string | null; topic: string | null; text: string; created_at: string }[]>;
  addIdea(userId: string, idea: { text: string; topic: string | null; idea_ref: string | null }): Promise<string>;
  removeIdea(id: string): Promise<void>;
};

export type CardRow = { user_word_id: string; direction: SrsDirection; due: string; state: string; scheduled_days: number };
export type SrsSettingsRow = { vocab_mode: VocabMode; vocab_batch: number; vocab_exercises: Exercise[] };
export type ReviewLog = {
  card_id: string;
  rating: number;
  exercise: Exercise;
  used_hint: boolean;
  correct: boolean;
  reviewed_at: string;
  session_id: string | null;
};

export type SrsStore = {
  settings(userId: string): Promise<SrsSettingsRow>;
  saveSettings(userId: string, settings: SrsSettingsRow): Promise<void>;
  cards(): Promise<CardRow[]>;
  dueCards(at: string): Promise<CardRow[]>;
  card(userWordId: string, direction: SrsDirection): Promise<({ id: string } & SrsCardState) | null>;
  saveCard(userId: string, card: { id?: string; user_word_id: string; direction: SrsDirection } & SrsCardState): Promise<string>;
  addCards(userId: string, cards: ({ user_word_id: string; direction: SrsDirection } & SrsCardState)[]): Promise<void>;
  addLog(userId: string, log: ReviewLog): Promise<void>;
  sessionAnswered(sessionId: string): Promise<boolean>;
  reviewedWordIds(): Promise<string[]>;
  reviewsSince(since: string): Promise<string[]>;
};

export type GroupProgressStore = {
  progress(): Promise<ProgressRow[]>;
  progressOf(slug: string): Promise<ProgressRow | null>;
  completions(): Promise<{ group_slug: string; completed_at: string }[]>;
  complete(
    userId: string,
    slug: string,
    result: { completed_at: string; first_try_correct: number; questions: number; words: number },
  ): Promise<void>;
};

export type SentenceCheck = { usesWord: boolean; grammarOk: boolean; noteVi: string };
export type SentenceCheckOutcome = { status: "done"; result: SentenceCheck } | { status: "unavailable" | "quota" | "timeout" | "failed" };

export type VocabularyAi = {
  available(): Promise<boolean>;
  checkSentence(word: string, sentence: string): Promise<SentenceCheckOutcome>;
};

export type VocabularyXp = { awardSessionOnce(ref: string): Promise<boolean> };
