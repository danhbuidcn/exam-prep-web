import { describe, expect, it } from "vitest";
import {
  checkDictationSentence,
  dictationHint,
  dictationSummary,
  startDictation,
  type DictationPorts,
} from "./application/practice-dictation";
import { getDictation } from "./application/browse-dictation";
import type { DictationAttempt, DictationItem } from "./domain/dictation";
import type { DictationAttempts } from "./domain/dictation-repository";

const item: DictationItem = {
  id: "d1",
  version: 1,
  title: "Morning",
  title_vi: null,
  cefr: "A2",
  topic: null,
  audio_url: null,
  sort_order: 1,
  sentences: [
    { text: "I wake up early", blanks: [1], variants: {}, vi: "" },
    { text: "She drinks tea", blanks: [2], variants: {}, vi: "" },
  ],
};

function memoryPorts() {
  const attempts: DictationAttempt[] = [];
  const seen = new Map<string, string>();
  const awarded: string[] = [];
  const repository: DictationAttempts = {
    deleteOpen: async () => {},
    start: async (_, started, mode) => {
      attempts.push({
        id: `a${attempts.length}`,
        item_ref: started.id,
        mode,
        current_index: 0,
        results: [],
        hints: [],
        accuracy: null,
        finished_at: null,
        created_at: "",
      });
      return { id: attempts.at(-1)!.id };
    },
    find: async (id) => attempts.find((attempt) => attempt.id === id)!,
    findOpen: async () => null,
    listNewestFirst: async () => [...attempts].reverse(),
    saveProgress: async (id, progress) =>
      void Object.assign(
        attempts.find((attempt) => attempt.id === id)!,
        progress,
      ),
    savePosition: async () => {},
    addHints: async (id, index, amount) => {
      const attempt = attempts.find((candidate) => candidate.id === id)!;
      attempt.hints[index] = (attempt.hints[index] ?? 0) + amount;
    },
    markSeenToday: async (_, attempt, index) => {
      const key = `${attempt.item_ref}:${index}`;
      if (!seen.has(key)) seen.set(key, attempt.id);
      return seen.get(key) === attempt.id;
    },
    hintsUsedToday: async () => 0,
  };
  const ports: DictationPorts = {
    content: { items: async () => [item], item: async () => item, audioUrl: () => null },
    attempts: repository,
    xp: { awardSentenceOnce: async (ref) => (awarded.includes(ref) ? false : (awarded.push(ref), true)) },
    userId: "u1",
  };
  return { ports, awarded };
}

describe("dictation practice", () => {
  it("scores a sentence, gives XP, and finishes with the accuracy once every sentence is checked", async () => {
    const { ports } = memoryPorts();
    const { id } = await startDictation(ports, "d1", "blanks");
    const first = await checkDictationSentence(ports, id, { index: 0, answers: ["wake"] });
    expect(first).toMatchObject({ correct: 1, total: 1, xp: 10, done: false, accuracy: null });
    const second = await checkDictationSentence(ports, id, { index: 1, answers: ["coffee"] });
    expect(second).toMatchObject({ correct: 0, done: true, accuracy: 50 });
    expect(await dictationSummary(ports, id)).toMatchObject({ accuracy: 50, xp: 10, wrongWords: ["tea"] });
  });

  it("names the newest finished attempt of a lesson so its result can be shown again", async () => {
    const { ports } = memoryPorts();
    expect((await getDictation(ports, "d1", "full")).lastDoneId).toBeNull();
    const { id } = await startDictation(ports, "d1", "blanks");
    await checkDictationSentence(ports, id, { index: 0, answers: ["wake"] });
    await checkDictationSentence(ports, id, { index: 1, answers: ["coffee"] });
    await startDictation(ports, "d1", "blanks");
    expect((await getDictation(ports, "d1", "full")).lastDoneId).toBe(id);
  });

  it("takes 15% of the XP per hint and gives no XP for a sentence already done today in another attempt", async () => {
    const { ports } = memoryPorts();
    const first = await startDictation(ports, "d1", "blanks");
    expect(await dictationHint(ports, first.id, { index: 0, box: 0 })).toEqual({ letter: "w" });
    expect((await checkDictationSentence(ports, first.id, { index: 0, answers: ["wake"] })).xp).toBe(9);
    const again = await startDictation(ports, "d1", "blanks");
    expect((await checkDictationSentence(ports, again.id, { index: 0, answers: ["wake"] })).xp).toBe(0);
  });
});
