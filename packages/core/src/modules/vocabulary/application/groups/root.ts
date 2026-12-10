import { AppError } from "@exam-prep/shared";
import type { VocabularyPorts } from "../vocabulary-ports";
import { masteryOf } from "../../../study";
import { firstSense } from "../../domain/word-entry";
import { nextGroupOf, toGroupWord, type EntryRow } from "../../domain/group-rows";
import { readGroupRows, readProgress } from "./group-data";
import type { RootDetail, WordPage } from "../../domain/group-types";

export async function getRoot(ports: VocabularyPorts, slug: string): Promise<RootDetail> {
  const r = await ports.library.root(slug);
  if (!r) throw new AppError("root_not_found");
  const words = new Map((await ports.library.wordsWithEntry(r.word_ids)).map((w) => [w.id, w]));
  const [rows, progress] = await Promise.all([readGroupRows(ports), readProgress(ports)]);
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
      .filter((w): w is EntryRow => Boolean(w))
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

export async function getWordPage(ports: VocabularyPorts, lemma: string): Promise<WordPage> {
  const rows = await ports.library.entriesByLemma(lemma);
  if (!rows.length) throw new AppError("word_not_found");
  const ids = rows.map((r) => r.id);
  const mine = (await ports.words.byRefs(ids)).filter((row) => row.kind === "word");
  const group = await ports.library.groupOfWords(ids);
  return {
    lemma: rows[0].lemma,
    entries: rows.map((r) => {
      const m = mine.find((x) => x.content_ref === r.id);
      return { ...toGroupWord(r), userWordId: m?.id ?? null, status: m ? masteryOf(m.srs_cards) : "new" };
    }),
    group: group ? { slug: group.slug, titleVi: group.title_vi, titleEn: group.title_en } : null,
  };
}
