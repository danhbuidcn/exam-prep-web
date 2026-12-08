import { contentDb } from "../../content/client";
import type { UserContext } from "../../user-context";
import { parseWordFile, parseWordList, type ParsedWord } from "../word-list";
import { check } from "../../db/check";
import { resolveMyWords, saveWord, updateMeaning } from "./my-words";
import { LibraryWord, WORD_COLUMNS, WordKind, WordRow, WordSource, toLibraryWord } from "./repo";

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

export type NewWord = { user_id: string; kind: WordKind; content_ref: string | null; custom_text: string | null; custom_meaning_vi: string | null; source: WordSource };

export async function insertChunks(ctx: UserContext, records: NewWord[]): Promise<{ error: { message: string } | null }> {
  for (let i = 0; i < records.length; i += 200) {
    const { error } = await ctx.db.from("user_words").insert(records.slice(i, i + 200));
    if (error) return { error };
  }
  return { error: null };
}
