import { AppError, listOf, type ListSpec } from "@exam-prep/shared";
import {
  PAGE_SIZE,
  hasMeaning,
  myStatesOf,
  myWordOf,
  toLibraryWord,
  type LibraryWord,
  type MyState,
  type MyWord,
  type SaveWordInput,
  type WordKind,
  type WordSource,
} from "../../domain/library-word";
import type { WordLibrary } from "../../domain/vocabulary-repository";
import type { VocabularyPorts } from "../vocabulary-ports";

export async function wordsByIds(library: WordLibrary, ids: string[]): Promise<Map<string, LibraryWord>> {
  return new Map((await library.wordsByIds(ids)).map((row) => [row.id, toLibraryWord(row)]));
}

export async function myStates(ports: VocabularyPorts, refs?: string[]): Promise<Map<string, MyState>> {
  return myStatesOf(refs ? await ports.words.byRefs(refs) : await ports.words.all());
}

export async function saveWord(ports: VocabularyPorts, input: SaveWordInput): Promise<string> {
  const text = input.text?.trim() || null;
  if (!input.contentRef && !text) throw new Error("saveWord needs contentRef or text");
  const existing = input.contentRef
    ? await ports.words.findByRef(input.kind, input.contentRef)
    : await ports.words.findByText(input.kind, text!);
  const context = input.context?.trim();
  if (existing) {
    const patch: { contexts?: string[]; custom_meaning_vi?: string } = {};
    if (context && !existing.contexts.includes(context)) patch.contexts = [...existing.contexts, context];
    if (input.meaning?.trim() && !existing.custom_meaning_vi && !input.contentRef) patch.custom_meaning_vi = input.meaning.trim();
    if (Object.keys(patch).length) await ports.words.update(existing.id, patch);
    return existing.id;
  }
  return ports.words.insert(ports.userId, {
    kind: input.kind,
    content_ref: input.contentRef ?? null,
    custom_text: input.contentRef ? null : text,
    custom_meaning_vi: input.contentRef ? null : input.meaning?.trim() || null,
    source: input.source,
    source_ref: input.sourceRef ?? null,
    source_title: input.sourceTitle ?? null,
    contexts: context ? [context] : [],
  });
}

export async function updateMeaning(ports: VocabularyPorts, userWordId: string, meaning: string | null) {
  if (!(await ports.words.setMeaning(userWordId, meaning?.trim() || null))) throw new AppError("word_not_found");
}

export async function deleteWord(ports: VocabularyPorts, userWordId: string) {
  if (!(await ports.words.remove(userWordId))) throw new AppError("word_not_found");
}

export async function resolveMyWords(ports: VocabularyPorts): Promise<MyWord[]> {
  const rows = await ports.words.all();
  const refs = (kind: WordKind) => rows.filter((row) => row.kind === kind && row.content_ref).map((row) => row.content_ref!);
  const [words, collocations, phrasal] = await Promise.all([
    wordsByIds(ports.library, refs("word")),
    ports.library.collocationRefs(refs("collocation")),
    ports.library.phrasalRefs(refs("phrasal")),
  ]);
  const collocationOf = new Map(collocations.map((row) => [row.id, row]));
  const phrasalOf = new Map(phrasal.map((row) => [row.id, { phrase: row.phrase, meaning_vi: row.senses?.[0]?.meaning_vi ?? null }]));
  return rows.map((row) => myWordOf(row, words, collocationOf, phrasalOf));
}

export const MY_WORDS_LIST: ListSpec<MyWord> = {
  mode: "more",
  size: PAGE_SIZE,
  text: (word) => `${word.text} ${word.meaningVi ?? ""}`,
  filters: { source: (word) => (word.source === "import" ? "manual" : word.source), kind: (word) => word.kind },
};

type SourceGroup = { source: WordSource; sourceTitle: string | null; sourceRef: string | null; total: number; due: number; fresh: number };

export async function listMyWords(ports: VocabularyPorts, raw: Record<string, string | undefined>) {
  const all = await resolveMyWords(ports);
  const now = ports.now().toISOString();
  const groups = new Map<string, SourceGroup>();
  for (const word of all) {
    const key = `${word.source}|${word.sourceRef ?? ""}`;
    const group = groups.get(key) ?? {
      source: word.source,
      sourceTitle: word.sourceTitle,
      sourceRef: word.sourceRef,
      total: 0,
      due: 0,
      fresh: 0,
    };
    group.total++;
    if (!word.nextDue) group.fresh++;
    else if (word.nextDue <= now) group.due++;
    groups.set(key, group);
  }
  const page = listOf([...all].reverse(), raw, MY_WORDS_LIST);
  return {
    total: all.length,
    filteredTotal: page.total,
    groups: [...groups.values()],
    words: page.items,
    q: page.q,
    filters: page.filters,
    facets: page.facets,
    offset: page.offset ?? 0,
  };
}

export async function vocabToday(ports: VocabularyPorts): Promise<{ due: number; fresh: number }> {
  const [due, mine] = await Promise.all([ports.srs.dueCards(ports.now().toISOString()), ports.words.all()]);
  const library = await wordsByIds(
    ports.library,
    mine.filter((word) => word.content_ref && word.kind === "word" && !word.srs_cards.length).map((word) => word.content_ref!),
  );
  const fresh = mine.filter((word) => !word.srs_cards.length && hasMeaning(word, library)).length;
  return { due: new Set(due.map((card) => card.user_word_id)).size, fresh };
}
