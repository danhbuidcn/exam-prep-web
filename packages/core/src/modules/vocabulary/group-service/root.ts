import { AppError } from "@exam-prep/shared";
import { contentDb } from "../../../platform/database/content-client";
import { check } from "../../../platform/database/check-result";
import type { UserContext } from "../../../platform/user-context";
import { masteryOf } from "../../study";
import { firstSense } from "../word-entry";
import { ENTRY_COLUMNS, nextGroupOf, readGroupRows, readProgress, toGroupWord, type WordRow } from "./repo";
import type { RootDetail, WordPage } from "./types";

export async function getRoot(ctx: UserContext, slug: string): Promise<RootDetail> {
  const r = check<{
    slug: string;
    form: string;
    alt: string;
    forms: string[];
    meaning_vi: string;
    cefr: string;
    origin_note_vi: string;
    word_ids: string[];
    affixes: { text: string; gloss_vi: string }[];
  } | null>(
    await contentDb()
      .from("word_roots")
      .select("slug, form, alt, forms, meaning_vi, cefr, origin_note_vi, word_ids, affixes")
      .eq("program", "ielts")
      .eq("slug", slug)
      .is("archived_at", null)
      .maybeSingle(),
  );
  if (!r) throw new AppError("root_not_found");
  const words = new Map<string, WordRow>();
  for (let i = 0; i < r.word_ids.length; i += 100) {
    for (const w of check<WordRow[]>(
      await contentDb()
        .from("words")
        .select(ENTRY_COLUMNS)
        .in("id", r.word_ids.slice(i, i + 100))
        .is("archived_at", null),
    ))
      words.set(w.id, w);
  }
  const [rows, progress] = await Promise.all([readGroupRows(), readProgress(ctx)]);
  const done = new Set(progress.keys());
  const next = nextGroupOf(rows, done);
  return {
    slug: r.slug,
    form: r.form,
    alt: r.alt,
    forms: r.forms,
    meaningVi: r.meaning_vi,
    cefr: r.cefr,
    originNoteVi: r.origin_note_vi,
    affixes: r.affixes ?? [],
    words: r.word_ids
      .map((id) => words.get(id))
      .filter((w): w is WordRow => Boolean(w))
      .map((w) => ({
        id: w.id,
        lemma: w.lemma,
        pos: w.pos,
        cefr: w.cefr,
        meaningVi: firstSense(w.entry)?.meaning_vi ?? null,
        parts: w.entry?.parts ?? [],
        hasEntry: Boolean(w.entry),
      })),
    groups: rows
      .filter((g) => g.root_slug === slug)
      .map((g) => ({
        slug: g.slug,
        titleVi: g.title_vi,
        titleEn: g.title_en,
        part: g.root_part,
        wordCount: g.word_ids.length,
        done: done.has(g.slug),
        status: done.has(g.slug) ? "done" : g.slug === next?.slug ? "next" : "todo",
      })),
  };
}

export async function getWordPage(ctx: UserContext, lemma: string): Promise<WordPage> {
  const rows = check<WordRow[]>(
    await contentDb()
      .from("words")
      .select(ENTRY_COLUMNS)
      .eq("lemma", lemma.toLowerCase())
      .is("archived_at", null)
      .not("entry", "is", null)
      .limit(6),
  );
  if (!rows.length) throw new AppError("word_not_found");
  const ids = rows.map((r) => r.id);
  const mine = check<{ id: string; content_ref: string; srs_cards: { state: string; scheduled_days: number; due: string }[] }[]>(
    (await ctx.db
      .from("user_words")
      .select("id, content_ref, srs_cards(state, scheduled_days, due)")
      .eq("kind", "word")
      .in("content_ref", ids)) as never,
  );
  const groupRows = check<{ slug: string; title_vi: string; title_en: string }[]>(
    await contentDb()
      .from("word_groups")
      .select("slug, title_vi, title_en")
      .eq("program", "ielts")
      .is("archived_at", null)
      .overlaps("word_ids", ids)
      .limit(1),
  );
  return {
    lemma: rows[0].lemma,
    entries: rows.map((r) => {
      const m = mine.find((x) => x.content_ref === r.id);
      return { ...toGroupWord(r), userWordId: m?.id ?? null, status: m ? masteryOf(m.srs_cards) : "new" };
    }),
    group: groupRows[0] ? { slug: groupRows[0].slug, titleVi: groupRows[0].title_vi, titleEn: groupRows[0].title_en } : null,
  };
}
