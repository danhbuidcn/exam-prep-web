import { contentDb } from "../../content/client";
import type { UserContext } from "../../user-context";
import { masteryOf, type MasteryStatus } from "../srs";
import { contextSentence, firstSense, wordForms, type WordEntry } from "../word-entry";
import { check } from "../../db/check";

export type WordKind = "word" | "collocation" | "phrasal";
export type WordSource =
  | "library" | "deck" | "group" | "reading" | "listening" | "writing" | "speaking"
  | "shadowing" | "dictation" | "manual" | "import" | "feedback" | "misses";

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
  /** F9: the word has a dictionary-style entry (words.entry). Definition, meaning and example then come from it when the plain columns are empty. */
  hasEntry: boolean;
  collocations: string[];
  /** Surface forms (pollute, pollutes, polluted…), only for words with an entry. */
  forms: string[];
}

/** The learner's state of one library item. */
export interface MyState {
  userWordId: string | null;
  status: MasteryStatus;
}

export const WORD_COLUMNS = "id, lemma, pos, cefr, ipa_us, definition_en, example_en, meaning_vi, topic, variants, entry";

export type WordRow = {
  id: string; lemma: string; pos: string; cefr: string | null; ipa_us: string | null; definition_en: string | null;
  example_en: string | null; meaning_vi: string | null; topic: string | null; variants: string[] | null; entry?: WordEntry | null;
};

export function toLibraryWord(r: WordRow): LibraryWord {
  const entry = r.entry ?? null;
  const sense = firstSense(entry);
  const forms = wordForms(r.lemma, r.pos, entry?.forms ?? []);
  return {
    id: r.id, lemma: r.lemma, pos: r.pos, cefr: r.cefr, ipaUs: r.ipa_us ?? entry?.ipa_us?.replace(/^\/|\/$/g, "") ?? null,
    definitionEn: r.definition_en ?? sense?.definition_en ?? null,
    exampleEn: r.example_en ?? (entry ? contextSentence(entry, forms)?.en ?? sense?.examples?.[0]?.en ?? null : null),
    meaningVi: r.meaning_vi ?? sense?.meaning_vi ?? null, topic: r.topic, variants: r.variants ?? [],
    hasEntry: Boolean(entry), collocations: entry?.collocations ?? [], forms: entry ? forms : [],
  };
}

/** Reads every row of a query in pages of 1000 (the API returns at most 1000 rows per request). */
export async function pageAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const part = check<T[]>(await page(from, from + 999));
    rows.push(...part);
    if (part.length < 1000) return rows;
  }
}

/** Content rows by id, in chunks (URL length). */
export async function wordsByIds(ids: string[]): Promise<Map<string, LibraryWord>> {
  const out = new Map<string, LibraryWord>();
  for (let i = 0; i < ids.length; i += 150) {
    const rows = check<WordRow[]>(
      await contentDb().from("words").select(WORD_COLUMNS).in("id", ids.slice(i, i + 150)).is("archived_at", null),
    );
    for (const r of rows) out.set(r.id, toLibraryWord(r));
  }
  return out;
}

export type MyWordRow = {
  id: string; kind: WordKind; content_ref: string | null; custom_text: string | null; custom_meaning_vi: string | null;
  source: WordSource; source_ref: string | null; source_title: string | null; contexts: string[]; created_at: string;
  srs_cards: { state: string; scheduled_days: number; due: string }[];
};

export async function loadMyWords(ctx: UserContext): Promise<MyWordRow[]> {
  const rows: MyWordRow[] = [];
  for (let from = 0; ; from += 1000) {
    const page = check<MyWordRow[]>(
      await ctx.db
        .from("user_words")
        .select("id, kind, content_ref, custom_text, custom_meaning_vi, source, source_ref, source_title, contexts, created_at, srs_cards(state, scheduled_days, due)")
        .order("created_at")
        .range(from, from + 999) as never,
    );
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

/** contentRef → the learner's state, for every saved library item. */
export async function myStates(ctx: UserContext, refs?: string[]): Promise<Map<string, MyState>> {
  const out = new Map<string, MyState>();
  const rows = refs
    ? (await Promise.all(Array.from({ length: Math.ceil(refs.length / 100) }, (_, i) =>
        ctx.db
          .from("user_words")
          .select("id, kind, content_ref, custom_text, custom_meaning_vi, source, source_ref, source_title, contexts, created_at, srs_cards(state, scheduled_days, due)")
          .in("content_ref", refs.slice(i * 100, i * 100 + 100)) as unknown as PromiseLike<{ data: MyWordRow[] | null; error: { message: string } | null }>,
      ))).flatMap((r) => check<MyWordRow[]>(r))
    : await loadMyWords(ctx);
  for (const w of rows) if (w.content_ref) out.set(w.content_ref, { userWordId: w.id, status: masteryOf(w.srs_cards) });
  return out;
}

export const stateOf = (states: Map<string, MyState>, id: string): MyState => states.get(id) ?? { userWordId: null, status: "new" };

export async function vocabToday(ctx: UserContext): Promise<{ due: number; fresh: number }> {
  const now = new Date().toISOString();
  const due = await pageAll<{ user_word_id: string }>((a, b) => ctx.db.from("srs_cards").select("user_word_id").lte("due", now).order("id").range(a, b) as never);
  const mine = await loadMyWords(ctx);
  const library = await wordsByIds(mine.filter((w) => w.content_ref && w.kind === "word" && !w.srs_cards.length).map((w) => w.content_ref!));
  const fresh = mine.filter((w) => !w.srs_cards.length && hasMeaning(w, library)).length;
  return { due: new Set(due.map((d) => d.user_word_id)).size, fresh };
}

export function hasMeaning(w: Pick<MyWordRow, "kind" | "content_ref" | "custom_meaning_vi">, library: Map<string, LibraryWord>): boolean {
  if (w.custom_meaning_vi) return true;
  if (!w.content_ref) return false;
  if (w.kind !== "word") return true;
  const lw = library.get(w.content_ref);
  return Boolean(lw && (lw.meaningVi || lw.definitionEn));
}
