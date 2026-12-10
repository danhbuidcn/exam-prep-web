import type { WordRow, WordSource } from "../../domain/library-word";
import type { NewUserWord } from "../../domain/vocabulary-repository";
import { parseWordFile, parseWordList, type ParsedWord } from "../../domain/word-list";
import type { VocabularyPorts } from "../vocabulary-ports";
import { resolveMyWords, saveWord, updateMeaning } from "./my-words";

export interface PreviewRow extends ParsedWord {
  group: "library" | "custom" | "saved";
  contentRef: string | null;
  libraryMeaningVi: string | null;
}

export async function previewWords(ports: VocabularyPorts, raw: string, format: "list" | "file"): Promise<PreviewRow[]> {
  const parsed = format === "file" ? parseWordFile(raw) : parseWordList(raw);
  const mine = await resolveMyWords(ports);
  const savedTexts = new Set(mine.map((word) => word.text.toLowerCase()));
  const library = new Map<string, WordRow>();
  for (const row of await ports.library.readyByLemmas([...new Set(parsed.map((word) => word.text.toLowerCase()))])) {
    if (!library.has(row.lemma.toLowerCase())) library.set(row.lemma.toLowerCase(), row);
  }
  const seen = new Set<string>();
  return parsed
    .filter((word) => {
      const key = word.text.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((word) => {
      const key = word.text.toLowerCase();
      const hit = library.get(key);
      const group = savedTexts.has(key) ? "saved" : hit ? "library" : "custom";
      return { ...word, group, contentRef: hit?.id ?? null, libraryMeaningVi: hit?.meaning_vi ?? null };
    });
}

export async function importWords(ports: VocabularyPorts, raw: string, format: "list" | "file"): Promise<number> {
  const rows = (await previewWords(ports, raw, format)).filter((row) => row.group !== "saved");
  const source: WordSource = format === "file" ? "import" : "manual";
  const records: NewUserWord[] = rows.map((row) =>
    row.contentRef
      ? {
          kind: "word",
          content_ref: row.contentRef,
          custom_text: null,
          custom_meaning_vi: row.meaning && row.meaning !== row.libraryMeaningVi ? row.meaning.trim() : null,
          source,
        }
      : { kind: "word", content_ref: null, custom_text: row.text.trim(), custom_meaning_vi: row.meaning?.trim() || null, source },
  );
  if (await ports.words.insertMany(ports.userId, records)) return rows.length;
  for (const row of rows) {
    if (row.contentRef) {
      const id = await saveWord(ports, { kind: "word", contentRef: row.contentRef, source });
      if (row.meaning && row.meaning !== row.libraryMeaningVi) await updateMeaning(ports, id, row.meaning);
    } else {
      await saveWord(ports, { kind: "word", text: row.text, meaning: row.meaning, source });
    }
  }
  return rows.length;
}
