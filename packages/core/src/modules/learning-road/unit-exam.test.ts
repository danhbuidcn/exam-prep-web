import { describe, expect, it } from "vitest";
import { EXAM_QUESTIONS, buildExam, examPassScore, gradeExam, seededRandom, type GrammarEntry, type VocabEntry } from "./unit-exam";

const vocab: VocabEntry[] = Array.from({ length: 60 }, (_, i) => ({ id: `w${i}`, lemma: `word${i}`, meaning: `nghia ${i}` }));
const grammar: GrammarEntry[] = Array.from({ length: 12 }, (_, i) => ({
  id: `e${i}`,
  prompt: `She ___ ${i}`,
  options: ["a", "b", "c", "d"],
  answer: i % 4,
  explanation: null,
}));

describe("buildExam", () => {
  it("gives 20 questions: at most 8 grammar, the rest vocab, every answer index points at the right option", () => {
    const qs = buildExam(vocab, grammar, seededRandom(1));
    expect(qs).toHaveLength(EXAM_QUESTIONS);
    expect(qs.filter((q) => q.kind === "grammar")).toHaveLength(8);
    for (const q of qs.filter((x) => x.kind === "vocab")) {
      const word = vocab.find((w) => `v:${w.id}` === q.id)!;
      expect(q.options[q.answer]).toBe(word.meaning);
      expect(new Set(q.options).size).toBe(4);
    }
  });
  it("changes with the draw (a retry gets other questions)", () => {
    const a = buildExam(vocab, grammar, seededRandom(1))
      .map((q) => q.id)
      .join();
    const b = buildExam(vocab, grammar, seededRandom(2))
      .map((q) => q.id)
      .join();
    expect(a).not.toBe(b);
  });
  it("fills with vocab when there is no grammar, and gives only grammar when the words are too few", () => {
    expect(buildExam(vocab, [], seededRandom(3))).toHaveLength(20);
    expect(buildExam(vocab.slice(0, 3), grammar, seededRandom(3)).every((q) => q.kind === "grammar")).toBe(true);
  });
});

describe("gradeExam", () => {
  const qs = Array.from({ length: 20 }, (_, i) => ({ kind: i < 5 ? ("grammar" as const) : ("vocab" as const), answer: 1 }));
  it("passes at 80% (16/20) and not at 15/20", () => {
    expect(examPassScore(20)).toBe(16);
    expect(
      gradeExam(
        qs,
        qs.map((_, i) => (i < 16 ? 1 : 0)),
      ).passed,
    ).toBe(true);
    const g = gradeExam(
      qs,
      qs.map((_, i) => (i < 15 ? 1 : null)),
    );
    expect(g).toMatchObject({ score: 15, percent: 75, passed: false });
    expect(g.wrong.vocab + g.wrong.grammar).toBe(5);
  });
});
