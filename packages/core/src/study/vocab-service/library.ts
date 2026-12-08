import { contentDb } from "../../content/client";
import { NotFoundError } from "../../errors";
import type { UserContext } from "../../user-context";
import { check } from "../../db/check";
import { saveWord } from "./my-words";
import { PAGE_SIZE, WORD_COLUMNS, WordRow, myStates, stateOf, toLibraryWord, wordsByIds } from "./repo";

export interface LibraryFilter {
  q?: string;
  cefr?: string[];
  topic?: string[];
  offset?: number;
  limit?: number;
}

export function libraryQuery(filter: LibraryFilter, columns: string, head = false) {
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
