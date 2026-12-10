import { AppError } from "@exam-prep/shared";
import { PAGE_SIZE, stateOf, toLibraryWord, type LibraryWord } from "../../domain/library-word";
import type { LibraryFilter } from "../../domain/vocabulary-repository";
import type { VocabularyPorts } from "../vocabulary-ports";
import { myStates, saveWord, wordsByIds } from "./my-words";

const MAX_PAGE = 100;
const SAVE_BATCH = 10;
const SAVE_POOL = 2000;
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export async function listLibrary(ports: VocabularyPorts, filter: LibraryFilter) {
  const offset = filter.offset ?? 0;
  const limit = Math.min(filter.limit ?? PAGE_SIZE, MAX_PAGE);
  const { rows, total } = await ports.library.search(filter, offset, limit);
  const states = await myStates(
    ports,
    rows.map((row) => row.id),
  );
  return { total, words: rows.map((row) => ({ ...toLibraryWord(row), ...stateOf(states, row.id) })) };
}

export async function libraryLevels(ports: Pick<VocabularyPorts, "library">): Promise<Record<string, number>> {
  const counts = await Promise.all(LEVELS.map((cefr) => ports.library.count({ cefr: [cefr] })));
  return Object.fromEntries(LEVELS.map((level, index) => [level, counts[index]]));
}

export async function saveTen(ports: VocabularyPorts, filter: LibraryFilter, random: boolean): Promise<string[]> {
  const ids = await ports.library.ids(filter, SAVE_POOL);
  const states = await myStates(ports, ids);
  let pool = ids.filter((id) => !states.get(id));
  if (random)
    pool = pool
      .map((id) => ({ id, key: Math.random() }))
      .sort((a, b) => a.key - b.key)
      .map((entry) => entry.id);
  return Promise.all(pool.slice(0, SAVE_BATCH).map((id) => saveWord(ports, { kind: "word", contentRef: id, source: "library" })));
}

export async function listDecks(ports: VocabularyPorts, cefr?: string) {
  const decks = await ports.library.decks(cefr);
  const [links, states] = await Promise.all([ports.library.deckLinks(decks.map((deck) => deck.id)), myStates(ports)]);
  return decks.map((deck) => {
    const words = links.filter((link) => link.deck_id === deck.id).map((link) => stateOf(states, link.word_id).status);
    return {
      ...deck,
      total: words.length,
      mastered: words.filter((status) => status === "mastered").length,
      learning: words.filter((status) => status === "learning").length,
      fresh: words.filter((status) => status === "new").length,
    };
  });
}

export async function deckWords(ports: VocabularyPorts, deckId: string) {
  const links = await ports.library.deckWords(deckId);
  if (!links.length) throw new AppError("deck_not_found");
  const ids = links.map((link) => link.word_id);
  const [words, states] = await Promise.all([wordsByIds(ports.library, ids), myStates(ports, ids)]);
  return links
    .map((link) => words.get(link.word_id))
    .filter((word): word is LibraryWord => Boolean(word))
    .map((word) => ({ ...word, ...stateOf(states, word.id) }));
}

export async function saveDeckTen(ports: VocabularyPorts, deckId: string): Promise<string[]> {
  const words = await deckWords(ports, deckId);
  return Promise.all(
    words
      .filter((word) => !word.userWordId)
      .slice(0, SAVE_BATCH)
      .map((word) => saveWord(ports, { kind: "word", contentRef: word.id, source: "deck", sourceRef: deckId })),
  );
}

export async function lookupLibrary(ports: Pick<VocabularyPorts, "library">, text: string): Promise<LibraryWord[]> {
  return (await ports.library.lookup(text)).map(toLibraryWord);
}
