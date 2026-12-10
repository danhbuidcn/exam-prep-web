import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { WordRow } from "../domain/library-word";
import type { CollocationRow, Deck, LibraryFilter, PhrasalRow, WordLibrary } from "../domain/vocabulary-repository";
import { supabaseGroupContent } from "./supabase-group-content";
import { inBatches, pageAll } from "./page-all";

const PROGRAM = "ielts";
const WORD_COLUMNS = "id, lemma, pos, cefr, ipa_us, definition_en, example_en, meaning_vi, topic, variants, entry";
const DISTRACTOR_COLUMNS = "id, lemma, pos, cefr, ipa_us, definition_en, example_en, meaning_vi, topic, variants";

const cleanQuery = (text: string | undefined) =>
  text
    ?.trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N} '-]/gu, "");

function libraryQuery(filter: LibraryFilter, columns: string, head = false) {
  let query = contentDb()
    .from("words")
    .select(columns, head ? { count: "exact", head: true } : { count: "exact" })
    .is("archived_at", null)
    .eq("is_ready", true);
  if (filter.cefr?.length) query = query.in("cefr", filter.cefr);
  if (filter.topic?.length) query = query.in("topic", filter.topic);
  const q = cleanQuery(filter.q);
  if (q) query = query.or(`lemma.ilike.%${q}%,meaning_vi.ilike.%${q}%,variants.cs.{${q}}`);
  return query;
}

export const supabaseWordLibrary = (): WordLibrary => ({
  wordsByIds: (ids) =>
    inBatches(ids, 150, async (batch) =>
      check<WordRow[]>(await contentDb().from("words").select(WORD_COLUMNS).in("id", batch).is("archived_at", null)),
    ),
  async search(filter, offset, limit) {
    const res = await libraryQuery(filter, WORD_COLUMNS)
      .order("lemma")
      .order("pos")
      .range(offset, offset + limit - 1);
    const rows = check<WordRow[]>(res as never);
    return { rows, total: res.count ?? rows.length };
  },
  async count(filter) {
    return (await libraryQuery(filter, "id", true)).count ?? 0;
  },
  async ids(filter, limit) {
    return check<{ id: string }[]>((await libraryQuery(filter, "id").order("lemma").limit(limit)) as never).map((row) => row.id);
  },
  async lookup(text) {
    const q = text
      .trim()
      .toLowerCase()
      .replace(/[%,()*]/g, "");
    if (!q) return [];
    return check<WordRow[]>(
      await contentDb().from("words").select(WORD_COLUMNS).is("archived_at", null).or(`lemma.ilike.${q},variants.cs.{${q}}`).limit(5),
    );
  },
  readyByLemmas: (lemmas) =>
    inBatches(lemmas, 100, async (batch) =>
      check<WordRow[]>(
        await contentDb().from("words").select(WORD_COLUMNS).is("archived_at", null).eq("is_ready", true).in("lemma", batch),
      ),
    ),
  async idsMatching(text) {
    const q = cleanQuery(text);
    if (!q) return [];
    return check<{ id: string }[]>(
      await contentDb().from("words").select("id").is("archived_at", null).ilike("lemma", `%${q}%`).limit(2000),
    ).map((row) => row.id);
  },
  async distractors(pos) {
    return check<WordRow[]>(
      (await contentDb()
        .from("words")
        .select(DISTRACTOR_COLUMNS)
        .is("archived_at", null)
        .not("meaning_vi", "is", null)
        .in("pos", pos.length ? pos : ["noun"])
        .order("ngsl_rank", { ascending: true, nullsFirst: false })
        .limit(600)) as never,
    );
  },
  async decks(cefr) {
    let query = contentDb()
      .from("decks")
      .select("id, slug, title, cefr, topic, sort_order")
      .eq("program", PROGRAM)
      .is("archived_at", null)
      .order("sort_order");
    if (cefr) query = query.eq("cefr", cefr);
    return check<Deck[]>(await query);
  },
  deckLinks: (deckIds) =>
    pageAll((from, to) => contentDb().from("deck_words").select("deck_id, word_id").in("deck_id", deckIds).range(from, to)),
  async deckWords(deckId) {
    return check(await contentDb().from("deck_words").select("word_id, sort_order").eq("deck_id", deckId).order("sort_order"));
  },
  async collocations() {
    return check<CollocationRow[]>(
      await contentDb()
        .from("collocations")
        .select("id, phrase, topic, meaning_vi, example, cefr")
        .is("archived_at", null)
        .order("sort_order"),
    );
  },
  async collocationRefs(ids) {
    return ids.length ? check(await contentDb().from("collocations").select("id, phrase, meaning_vi").in("id", ids)) : [];
  },
  async phrasalVerbs() {
    return check<PhrasalRow[]>(
      await contentDb()
        .from("phrasal_verbs")
        .select("id, phrase, verb, particle, topic, pattern, type, register, formal_alt, band, senses, freq_rank")
        .is("archived_at", null)
        .order("particle")
        .order("freq_rank"),
    );
  },
  async phrasalRefs(ids) {
    return ids.length ? check(await contentDb().from("phrasal_verbs").select("id, phrase, senses").in("id", ids)) : [];
  },
  async ideas() {
    return check<Record<string, unknown>[]>(
      await contentDb()
        .from("ideas")
        .select("id, topic, side, claim, reason, example, explanation_vi, band, use_for")
        .is("archived_at", null)
        .order("sort_order"),
    );
  },
  ...supabaseGroupContent(),
});
