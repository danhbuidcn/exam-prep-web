import { describe, expect, it } from "vitest";
import { completeGroup } from "./application/groups/finish";
import { answerStep, finishSession } from "./application/srs/session";
import { deleteWord, resolveMyWords, saveWord } from "./application/vocab/my-words";
import type { VocabularyPorts } from "./application/vocabulary-ports";
import type { MyWordRow } from "./domain/library-word";
import type { GroupProgressStore, SrsStore, UserWordStore, WordLibrary } from "./domain/vocabulary-repository";

const word = {
  id: "w1",
  lemma: "resilient",
  pos: "adj",
  cefr: "C1",
  ipa_us: null,
  definition_en: "able to recover",
  example_en: null,
  meaning_vi: "kiên cường",
  topic: null,
  variants: [],
};

function memoryPorts() {
  const rows: MyWordRow[] = [];
  const cards: { id: string; user_word_id: string; direction: string; reps: number }[] = [];
  const logs: { session_id: string | null }[] = [];
  const paid = new Set<string>();
  const completed: string[] = [];
  const words = {
    all: async () => rows,
    byRefs: async (refs: string[]) => rows.filter((row) => row.content_ref && refs.includes(row.content_ref)),
    findByRef: async (kind: string, ref: string) => rows.find((row) => row.kind === kind && row.content_ref === ref) ?? null,
    findByText: async (kind: string, text: string) =>
      rows.find((row) => row.kind === kind && !row.content_ref && row.custom_text?.toLowerCase() === text.toLowerCase()) ?? null,
    update: async (id: string, patch: Partial<MyWordRow>) =>
      void Object.assign(
        rows.find((row) => row.id === id)!,
        patch,
      ),
    insert: async (_: string, added: Partial<MyWordRow>) => {
      rows.push({
        id: `u${rows.length}`,
        source_ref: null,
        source_title: null,
        contexts: [],
        created_at: "",
        srs_cards: [],
        ...added,
      } as MyWordRow);
      return rows.at(-1)!.id;
    },
    remove: async (id: string) => {
      const at = rows.findIndex((row) => row.id === id);
      if (at < 0) return false;
      rows.splice(at, 1);
      return true;
    },
  } as unknown as UserWordStore;
  const library = {
    wordsByIds: async (ids: string[]) => (ids.includes("w1") ? [word] : []),
    collocationRefs: async () => [],
    phrasalRefs: async () => [],
    group: async () => ({ slug: "g1", title_en: "Strength", word_ids: ["w1"] }),
    groups: async () => [{ slug: "g1" }, { slug: "g2" }],
  } as unknown as WordLibrary;
  const srs = {
    card: async () => null,
    saveCard: async (_: string, card: { user_word_id: string; direction: string; reps: number }) => {
      cards.push({ id: `c${cards.length}`, ...card });
      return cards.at(-1)!.id;
    },
    addCards: async (_: string, added: { user_word_id: string; direction: string; reps: number }[]) =>
      void cards.push(...added.map((card, index) => ({ id: `g${index}`, ...card }))),
    addLog: async (_: string, log: { session_id: string | null }) => void logs.push(log),
    sessionAnswered: async (sessionId: string) => logs.some((log) => log.session_id === sessionId),
  } as unknown as SrsStore;
  const groups = {
    progress: async () => completed.map((slug) => ({ group_slug: slug, first_try_correct: 0, questions: 0, words: 0 })),
    complete: async (_: string, slug: string) => void completed.push(slug),
  } as unknown as GroupProgressStore;
  const ports: VocabularyPorts = {
    library,
    words,
    srs,
    groups,
    ai: { available: async () => false, checkSentence: async () => ({ status: "unavailable" }) },
    xp: { awardSessionOnce: async (ref) => !paid.has(ref) && Boolean(paid.add(ref)) },
    userId: "u1",
    now: () => new Date("2026-12-10T00:00:00Z"),
  };
  return { ports, rows, cards };
}

describe("vocabulary", () => {
  it("saves a word once, keeps new contexts and shows the library meaning", async () => {
    const { ports, rows } = memoryPorts();
    const id = await saveWord(ports, { kind: "word", contentRef: "w1", source: "reading", context: "She is resilient." });
    expect(await saveWord(ports, { kind: "word", contentRef: "w1", source: "reading", context: "A resilient city." })).toBe(id);
    expect(rows[0].contexts).toEqual(["She is resilient.", "A resilient city."]);
    expect((await resolveMyWords(ports))[0]).toMatchObject({ text: "resilient", meaningVi: "kiên cường", status: "new" });
    await expect(deleteWord(ports, "missing")).rejects.toMatchObject({ code: "word_not_found" });
  });

  it("schedules a reviewed card and pays session XP once, only after an answer", async () => {
    const { ports, cards } = memoryPorts();
    expect(await finishSession(ports, "s1")).toEqual({ xp: 0 });
    const result = await answerStep(ports, {
      userWordId: "u0",
      direction: "recognition",
      rating: "good",
      exercise: "choice",
      correct: true,
      sessionId: "s1",
    });
    expect(result.nextDays).toBeGreaterThan(0);
    expect(cards).toHaveLength(1);
    expect(await finishSession(ports, "s1")).toEqual({ xp: 25 });
    expect(await finishSession(ports, "s1")).toEqual({ xp: 0 });
  });

  it("completes a group: saves its words, adds both cards and points to the next group", async () => {
    const { ports, cards } = memoryPorts();
    const done = await completeGroup(ports, "g1", { questions: 4, firstTryCorrect: 3 });
    expect(done).toMatchObject({ xp: 25, words: 1, newWords: 1, cards: 2, nextSlug: "g2" });
    expect(cards.map((card) => card.direction)).toEqual(["recognition", "production"]);
  });
});
