import { listOf, type ListSpec } from "@exam-prep/shared";
import { contentDb } from "../../content/client";
import { NotFoundError } from "../../errors";
import type { UserContext } from "../../user-context";
import { masteryOf, type MasteryStatus } from "../srs";
import { check } from "../../db/check";
import { PAGE_SIZE, WordKind, WordSource, loadMyWords, wordsByIds } from "./repo";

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
