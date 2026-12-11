import { learningApiAction } from "@/shared/api";
import type { Collocation, LibraryWord, PreviewRow } from "./vocab-types";

export async function findLibraryWord(text: string): Promise<{ word: LibraryWord; collocations: Collocation[] } | null> {
  const { library } = await learningApiAction<{ library: LibraryWord[] }>("GET", `/ielts/vocab/lookup?text=${encodeURIComponent(text)}`);
  if (!library[0]) return null;
  const lemma = library[0].lemma.toLowerCase();
  const { items } = await learningApiAction<{ items: Collocation[] }>("GET", "/ielts/vocab/collocations");
  const re = new RegExp(`\\b${lemma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  return { word: library[0], collocations: items.filter((c) => re.test(c.phrase)).slice(0, 4) };
}

export const previewImport = (raw: string, format: "list" | "file") =>
  learningApiAction<{ rows: PreviewRow[] }>("POST", "/ielts/vocab/import/preview", { raw, format }).then((r) => r.rows);
