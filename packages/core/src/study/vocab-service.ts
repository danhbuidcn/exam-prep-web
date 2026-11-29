// S3 F1 + F2: vocabulary library, decks, collocations, phrasal verbs, ideas, "my words".
import { listOf, type ListResult, type ListSpec } from "@exam-prep/shared";
import { contentDb } from "../content/client";
import { NotFoundError } from "../errors";
import type { UserContext } from "../user-context";
import { masteryOf, type MasteryStatus } from "./srs";
import { contextSentence, firstSense, wordForms, type WordEntry } from "./word-entry";
import { parseWordFile, parseWordList, type ParsedWord } from "./word-list";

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

const WORD_COLUMNS = "id, lemma, pos, cefr, ipa_us, definition_en, example_en, meaning_vi, topic, variants, entry";

type WordRow = {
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

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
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

type MyWordRow = {
  id: string; kind: WordKind; content_ref: string | null; custom_text: string | null; custom_meaning_vi: string | null;
  source: WordSource; source_ref: string | null; source_title: string | null; contexts: string[]; created_at: string;
  srs_cards: { state: string; scheduled_days: number; due: string }[];
};

async function loadMyWords(ctx: UserContext): Promise<MyWordRow[]> {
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

const stateOf = (states: Map<string, MyState>, id: string): MyState => states.get(id) ?? { userWordId: null, status: "new" };

// ---- Today strip ----

export async function vocabToday(ctx: UserContext): Promise<{ due: number; fresh: number }> {
  const now = new Date().toISOString();
  const due = await pageAll<{ user_word_id: string }>((a, b) => ctx.db.from("srs_cards").select("user_word_id").lte("due", now).order("id").range(a, b) as never);
  const mine = await loadMyWords(ctx);
  const library = await wordsByIds(mine.filter((w) => w.content_ref && w.kind === "word" && !w.srs_cards.length).map((w) => w.content_ref!));
  const fresh = mine.filter((w) => !w.srs_cards.length && hasMeaning(w, library)).length;
  return { due: new Set(due.map((d) => d.user_word_id)).size, fresh };
}

function hasMeaning(w: Pick<MyWordRow, "kind" | "content_ref" | "custom_meaning_vi">, library: Map<string, LibraryWord>): boolean {
  if (w.custom_meaning_vi) return true;
  if (!w.content_ref) return false;
  if (w.kind !== "word") return true;
  const lw = library.get(w.content_ref);
  return Boolean(lw && (lw.meaningVi || lw.definitionEn));
}

// ---- Library (F1) ----

export interface LibraryFilter {
  q?: string;
  cefr?: string[];
  topic?: string[];
  offset?: number;
  limit?: number;
}

function libraryQuery(filter: LibraryFilter, columns: string, head = false) {
  let query = contentDb().from("words").select(columns, head ? { count: "exact", head: true } : { count: "exact" }).is("archived_at", null).eq("is_ready", true);
  if (filter.cefr?.length) query = query.in("cefr", filter.cefr);
  if (filter.topic?.length) query = query.in("topic", filter.topic);
  const q = filter.q?.trim().toLowerCase().replace(/[^\p{L}\p{N} '-]/gu, "");
  // Substring of the word or of its Vietnamese meaning (docs/specs/design/lists.md); the exact variant still matches.
  if (q) query = query.or(`lemma.ilike.%${q}%,meaning_vi.ilike.%${q}%,variants.cs.{${q}}`);
  return query;
}

export async function listLibrary(ctx: UserContext, filter: LibraryFilter) {
  const offset = filter.offset ?? 0;
  const limit = Math.min(filter.limit ?? PAGE_SIZE, 100);
  const res = await libraryQuery(filter, WORD_COLUMNS).order("lemma").order("pos").range(offset, offset + limit - 1);
  const rows = check<WordRow[]>(res as never);
  const states = await myStates(ctx, rows.map((r) => r.id));
  return {
    total: res.count ?? rows.length,
    words: rows.map((r) => ({ ...toLibraryWord(r), ...stateOf(states, r.id) })),
  };
}

/** Number of ready words per level (A1–C2 chips; 0 → "Sắp có"). */
export async function libraryLevels(): Promise<Record<string, number>> {
  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const counts = await Promise.all(levels.map((cefr) => libraryQuery({ cefr: [cefr] }, "id", true)));
  return Object.fromEntries(levels.map((l, i) => [l, counts[i].count ?? 0]));
}

/**
 * "Học 10" / "Ngẫu nhiên 10": saves 10 unsaved words of the filter and returns their user word ids
 * for a session of just these words.
 */
export async function saveTen(ctx: UserContext, filter: LibraryFilter, random: boolean): Promise<string[]> {
  const rows = check<{ id: string }[]>(await libraryQuery(filter, "id").order("lemma").limit(2000) as never);
  const states = await myStates(ctx, rows.map((r) => r.id));
  let pool = rows.map((r) => r.id).filter((id) => !states.get(id));
  if (random) pool = pool.map((id) => ({ id, k: Math.random() })).sort((a, b) => a.k - b.k).map((x) => x.id);
  return Promise.all(pool.slice(0, 10).map((id) => saveWord(ctx, { kind: "word", contentRef: id, source: "library" })));
}

// ---- Decks ----

export async function listDecks(ctx: UserContext, cefr?: string) {
  let q = contentDb().from("decks").select("id, slug, title, cefr, topic, sort_order").eq("program", "ielts").is("archived_at", null).order("sort_order");
  if (cefr) q = q.eq("cefr", cefr);
  const decks = check<{ id: string; slug: string; title: string; cefr: string; topic: string }[]>(await q);
  const links: { deck_id: string; word_id: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const page = check<{ deck_id: string; word_id: string }[]>(
      await contentDb().from("deck_words").select("deck_id, word_id").in("deck_id", decks.map((d) => d.id)).range(from, from + 999),
    );
    links.push(...page);
    if (page.length < 1000) break;
  }
  const states = await myStates(ctx);
  return decks.map((d) => {
    const words = links.filter((l) => l.deck_id === d.id).map((l) => stateOf(states, l.word_id).status);
    return {
      ...d,
      total: words.length,
      mastered: words.filter((s) => s === "mastered").length,
      learning: words.filter((s) => s === "learning").length,
      fresh: words.filter((s) => s === "new").length,
    };
  });
}

export async function deckWords(ctx: UserContext, deckId: string) {
  const links = check<{ word_id: string; sort_order: number }[]>(
    await contentDb().from("deck_words").select("word_id, sort_order").eq("deck_id", deckId).order("sort_order"),
  );
  if (!links.length) throw new NotFoundError("Deck not found");
  const words = await wordsByIds(links.map((l) => l.word_id));
  const states = await myStates(ctx, links.map((l) => l.word_id));
  return links.map((l) => words.get(l.word_id)).filter(Boolean).map((w) => ({ ...w!, ...stateOf(states, w!.id) }));
}

/** "Học 10" on a deck: saves the first 10 unsaved words of the deck. */
export async function saveDeckTen(ctx: UserContext, deckId: string): Promise<string[]> {
  const words = await deckWords(ctx, deckId);
  return Promise.all(words.filter((x) => !x.userWordId).slice(0, 10).map((w) => saveWord(ctx, { kind: "word", contentRef: w.id, source: "deck", sourceRef: deckId })));
}

// ---- Collocations, phrasal verbs, ideas (small lists, no paging) ----

export async function listCollocations(ctx: UserContext) {
  const rows = check<{ id: string; phrase: string; topic: string; meaning_vi: string; example: string; cefr: string }[]>(
    await contentDb().from("collocations").select("id, phrase, topic, meaning_vi, example, cefr").is("archived_at", null).order("sort_order"),
  );
  const states = await myStates(ctx);
  return rows.map((r) => ({ ...r, ...stateOf(states, r.id) }));
}

interface PhrasalRow {
  id: string; phrase: string; verb: string; particle: string; topic: string | null; pattern: string | null; type: string | null;
  register: string | null; formal_alt: string | null; band: number | null; freq_rank: number | null;
  senses: { definition_en?: string; meaning_vi?: string; example?: string }[] | null;
}

export async function listPhrasalVerbs(ctx: UserContext) {
  const rows = check<PhrasalRow[]>(
    await contentDb()
      .from("phrasal_verbs")
      .select("id, phrase, verb, particle, topic, pattern, type, register, formal_alt, band, senses, freq_rank")
      .is("archived_at", null)
      .order("particle")
      .order("freq_rank"),
  );
  const states = await myStates(ctx);
  return rows.map((r) => ({ ...r, senses: r.senses ?? [], ...stateOf(states, r.id) }));
}

// ---- Paged lists (L5 collocations, L6 phrasal verbs): docs/specs/design/lists.md ----

type CollocationItem = Awaited<ReturnType<typeof listCollocations>>[number];
type PhrasalItem = Awaited<ReturnType<typeof listPhrasalVerbs>>[number];

export const COLLOCATION_LIST: ListSpec<CollocationItem> = {
  mode: "page",
  size: 10,
  text: (c) => `${c.phrase} ${c.meaning_vi ?? ""}`,
  filters: { topic: (c) => c.topic, cefr: (c) => c.cefr },
};

export const PHRASAL_LIST: ListSpec<PhrasalItem> = {
  mode: "page",
  size: 10,
  text: (p) => `${p.phrase} ${p.senses.map((x) => x.meaning_vi ?? "").join(" ")}`,
  filters: { type: (p) => p.type, use: (p) => p.register },
};

const byText = <T,>(key: (item: T) => string) => (a: T, b: T) => key(a).localeCompare(key(b));

/** Collocations of one page: by topic, then A–Z. */
export async function listCollocationPage(ctx: UserContext, raw: Record<string, string | undefined>): Promise<ListResult<CollocationItem>> {
  const rows = (await listCollocations(ctx)).sort((a, b) => a.topic.localeCompare(b.topic) || a.phrase.localeCompare(b.phrase) || (a.id < b.id ? -1 : 1));
  return listOf(rows, raw, COLLOCATION_LIST);
}

/** Phrasal verbs of one page: A–Z. */
export async function listPhrasalPage(ctx: UserContext, raw: Record<string, string | undefined>): Promise<ListResult<PhrasalItem>> {
  const rows = (await listPhrasalVerbs(ctx)).sort(byText((p) => p.phrase));
  return listOf(rows, raw, PHRASAL_LIST);
}

export async function listIdeas(ctx: UserContext) {
  const ideas = check<Record<string, unknown>[]>(
    await contentDb().from("ideas").select("id, topic, side, claim, reason, example, explanation_vi, band, use_for").is("archived_at", null).order("sort_order"),
  );
  const mine = check<{ id: string; idea_ref: string | null; topic: string | null; text: string; created_at: string }[]>(
    await ctx.db.from("user_ideas").select("id, idea_ref, topic, text, created_at").order("created_at", { ascending: false }),
  );
  return { ideas, mine };
}

export async function saveIdea(ctx: UserContext, input: { text: string; topic?: string | null; ideaRef?: string | null }) {
  const text = input.text.trim().slice(0, 600);
  const row = check<{ id: string }>(
    await ctx.db.from("user_ideas").insert({ user_id: ctx.userId, text, topic: input.topic ?? null, idea_ref: input.ideaRef ?? null }).select("id").single(),
  );
  return row.id;
}

export async function deleteIdea(ctx: UserContext, id: string) {
  check(await ctx.db.from("user_ideas").delete().eq("id", id));
}

// ---- My words (F2) ----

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

/** Shared by every screen that saves a word. Already saved → adds the context sentence only. Returns the user word id. */
export async function saveWord(ctx: UserContext, input: SaveWordInput): Promise<string> {
  const text = input.text?.trim() || null;
  let existing: { id: string; contexts: string[]; custom_meaning_vi: string | null } | null = null;
  if (input.contentRef) {
    existing = check(await ctx.db.from("user_words").select("id, contexts, custom_meaning_vi").eq("kind", input.kind).eq("content_ref", input.contentRef).maybeSingle());
  } else if (text) {
    existing = check(await ctx.db.from("user_words").select("id, contexts, custom_meaning_vi").eq("kind", input.kind).is("content_ref", null).ilike("custom_text", text.replace(/[%_]/g, "\\$&")).maybeSingle());
  } else {
    throw new Error("saveWord needs contentRef or text");
  }
  const context = input.context?.trim();
  if (existing) {
    const patch: { contexts?: string[]; custom_meaning_vi?: string } = {};
    if (context && !existing.contexts.includes(context)) patch.contexts = [...existing.contexts, context];
    if (input.meaning?.trim() && !existing.custom_meaning_vi && !input.contentRef) patch.custom_meaning_vi = input.meaning.trim();
    if (Object.keys(patch).length) check(await ctx.db.from("user_words").update(patch).eq("id", existing.id));
    return existing.id;
  }
  const row = check<{ id: string }>(
    await ctx.db
      .from("user_words")
      .insert({
        user_id: ctx.userId,
        kind: input.kind,
        content_ref: input.contentRef ?? null,
        custom_text: input.contentRef ? null : text,
        custom_meaning_vi: input.contentRef ? null : input.meaning?.trim() || null,
        source: input.source,
        source_ref: input.sourceRef ?? null,
        source_title: input.sourceTitle ?? null,
        contexts: context ? [context] : [],
      })
      .select("id")
      .single(),
  );
  return row.id;
}

export async function updateMeaning(ctx: UserContext, userWordId: string, meaning: string | null) {
  const res = check<{ id: string }[]>(await ctx.db.from("user_words").update({ custom_meaning_vi: meaning?.trim() || null }).eq("id", userWordId).select("id"));
  if (!res.length) throw new NotFoundError("Word not found");
}

/** Deletes the word and its 2 cards (cascade). */
export async function deleteWord(ctx: UserContext, userWordId: string) {
  const res = check<{ id: string }[]>(await ctx.db.from("user_words").delete().eq("id", userWordId).select("id"));
  if (!res.length) throw new NotFoundError("Word not found");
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

/** Every saved item with its text and meaning resolved from Content. */
export async function resolveMyWords(ctx: UserContext): Promise<MyWord[]> {
  const rows = await loadMyWords(ctx);
  const refs = (kind: WordKind) => rows.filter((r) => r.kind === kind && r.content_ref).map((r) => r.content_ref!);
  const words = await wordsByIds(refs("word"));
  const colloc = new Map<string, { phrase: string; meaning_vi: string | null }>();
  const phrasal = new Map<string, { phrase: string; meaning_vi: string | null }>();
  if (refs("collocation").length) {
    for (const r of check<{ id: string; phrase: string; meaning_vi: string | null }[]>(await contentDb().from("collocations").select("id, phrase, meaning_vi").in("id", refs("collocation")))) colloc.set(r.id, r);
  }
  if (refs("phrasal").length) {
    for (const r of check<{ id: string; phrase: string; senses: { meaning_vi: string }[] }[]>(await contentDb().from("phrasal_verbs").select("id, phrase, senses").in("id", refs("phrasal")))) {
      phrasal.set(r.id, { phrase: r.phrase, meaning_vi: r.senses?.[0]?.meaning_vi ?? null });
    }
  }
  return rows.map((r) => {
    let text = r.custom_text ?? "";
    let libraryMeaning: string | null = null;
    if (r.content_ref) {
      const lib = r.kind === "word" ? words.get(r.content_ref) : r.kind === "collocation" ? colloc.get(r.content_ref) : phrasal.get(r.content_ref);
      if (lib && "lemma" in lib) {
        text = lib.lemma;
        libraryMeaning = lib.meaningVi ?? lib.definitionEn;
      } else if (lib) {
        text = lib.phrase;
        libraryMeaning = lib.meaning_vi;
      }
    }
    const meaning = r.custom_meaning_vi ?? libraryMeaning;
    const dues = r.srs_cards.map((c) => c.due).sort();
    return {
      id: r.id, kind: r.kind, contentRef: r.content_ref, text, meaningVi: meaning, libraryMeaningVi: libraryMeaning,
      missingMeaning: !meaning, source: r.source, sourceRef: r.source_ref, sourceTitle: r.source_title,
      nextDue: dues[0] ?? null, status: masteryOf(r.srs_cards), createdAt: r.created_at,
    };
  });
}

export const MY_WORDS_LIST: ListSpec<MyWord> = {
  mode: "more",
  size: PAGE_SIZE,
  text: (w) => `${w.text} ${w.meaningVi ?? ""}`,
  filters: { source: (w) => (w.source === "import" ? "manual" : w.source), kind: (w) => w.kind },
};

/** "Từ của tôi" (L4): newest first, search over the word and its meaning, filters source and kind, "Xem thêm" by offset. */
export async function listMyWords(ctx: UserContext, raw: Record<string, string | undefined>) {
  const all = await resolveMyWords(ctx);
  const now = new Date().toISOString();
  const groupsMap = new Map<string, { source: WordSource; sourceTitle: string | null; sourceRef: string | null; total: number; due: number; fresh: number }>();
  for (const w of all) {
    const key = `${w.source}|${w.sourceRef ?? ""}`;
    const g = groupsMap.get(key) ?? { source: w.source, sourceTitle: w.sourceTitle, sourceRef: w.sourceRef, total: 0, due: 0, fresh: 0 };
    g.total++;
    if (!w.nextDue) g.fresh++;
    else if (w.nextDue <= now) g.due++;
    groupsMap.set(key, g);
  }
  const page = listOf([...all].reverse(), raw, MY_WORDS_LIST);
  return { total: all.length, filteredTotal: page.total, groups: [...groupsMap.values()], words: page.items, q: page.q, filters: page.filters, facets: page.facets, offset: page.offset ?? 0 };
}

// ---- Add words (F2 dialog) ----

/** Library rows whose lemma matches the text (case-insensitive). */
export async function lookupLibrary(text: string): Promise<LibraryWord[]> {
  const q = text.trim().toLowerCase().replace(/[%,()*]/g, "");
  if (!q) return [];
  const rows = check<WordRow[]>(
    await contentDb().from("words").select(WORD_COLUMNS).is("archived_at", null).or(`lemma.ilike.${q},variants.cs.{${q}}`).limit(5),
  );
  return rows.map(toLibraryWord);
}

export interface PreviewRow extends ParsedWord {
  group: "library" | "custom" | "saved";
  contentRef: string | null;
  libraryMeaningVi: string | null;
}

/** Splits a list into: in the library · not in the library · already saved (skipped). */
export async function previewWords(ctx: UserContext, raw: string, format: "list" | "file"): Promise<PreviewRow[]> {
  const parsed = format === "file" ? parseWordFile(raw) : parseWordList(raw);
  const mine = await resolveMyWords(ctx);
  const savedTexts = new Set(mine.map((w) => w.text.toLowerCase()));
  const lemmas = [...new Set(parsed.map((p) => p.text.toLowerCase()))];
  const lib = new Map<string, WordRow>();
  for (let i = 0; i < lemmas.length; i += 100) {
    const chunk = lemmas.slice(i, i + 100);
    const rows = check<WordRow[]>(await contentDb().from("words").select(WORD_COLUMNS).is("archived_at", null).eq("is_ready", true).in("lemma", chunk));
    for (const r of rows) if (!lib.has(r.lemma.toLowerCase())) lib.set(r.lemma.toLowerCase(), r);
  }
  const seen = new Set<string>();
  return parsed
    .filter((p) => {
      const k = p.text.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((p) => {
      const k = p.text.toLowerCase();
      const hit = lib.get(k);
      const group = savedTexts.has(k) ? "saved" : hit ? "library" : "custom";
      return { ...p, group, contentRef: hit?.id ?? null, libraryMeaningVi: hit?.meaning_vi ?? null };
    });
}

/** Saves the preview rows that are not saved yet. Returns how many were added. */
export async function importWords(ctx: UserContext, raw: string, format: "list" | "file"): Promise<number> {
  const rows = (await previewWords(ctx, raw, format)).filter((r) => r.group !== "saved");
  const source: WordSource = format === "file" ? "import" : "manual";
  const records: NewWord[] = rows.map((r) =>
    r.contentRef
      ? { user_id: ctx.userId, kind: "word", content_ref: r.contentRef, custom_text: null, custom_meaning_vi: r.meaning && r.meaning !== r.libraryMeaningVi ? r.meaning.trim() : null, source }
      : { user_id: ctx.userId, kind: "word", content_ref: null, custom_text: r.text.trim(), custom_meaning_vi: r.meaning?.trim() || null, source },
  );
  // One insert per 200 rows. A parallel request may have saved some of them first → fall back to saving one by one.
  const { error } = await insertChunks(ctx, records);
  if (error) {
    for (const r of rows) {
      if (r.contentRef) {
        const id = await saveWord(ctx, { kind: "word", contentRef: r.contentRef, source });
        if (r.meaning && r.meaning !== r.libraryMeaningVi) await updateMeaning(ctx, id, r.meaning);
      } else {
        await saveWord(ctx, { kind: "word", text: r.text, meaning: r.meaning, source });
      }
    }
  }
  return rows.length;
}

type NewWord = { user_id: string; kind: WordKind; content_ref: string | null; custom_text: string | null; custom_meaning_vi: string | null; source: WordSource };

async function insertChunks(ctx: UserContext, records: NewWord[]): Promise<{ error: { message: string } | null }> {
  for (let i = 0; i < records.length; i += 200) {
    const { error } = await ctx.db.from("user_words").insert(records.slice(i, i + 200));
    if (error) return { error };
  }
  return { error: null };
}
