import { describe, expect, it } from "vitest";
import { answerGrammar } from "./application/answer-grammar";
import { grammarMistakePage } from "./application/grammar-mistakes";
import { grammarOverview, nextGrammarLesson } from "./application/grammar-overview";
import type { GrammarPorts } from "./application/grammar-ports";
import { answerGrammarCheck, startGrammarCheck } from "./application/run-gap-check";
import type { ProgressUpdate } from "./domain/grammar-answer";
import type { Catalog, CheckRow, ExerciseRow, LessonProgress } from "./domain/grammar-catalog";
import type { OpenMistake } from "./domain/grammar-repository";

const exercise = (id: string, lesson: string, sort: number, extra: Partial<ExerciseRow> = {}): ExerciseRow => ({
  id,
  lesson_id: lesson,
  sort_order: sort,
  type: "fill",
  prompt: `${id} prompt`,
  options: null,
  answers: ["went"],
  already_correct: false,
  explanation_vi: null,
  explanation_en: null,
  use_in_check: false,
  ...extra,
});

const lesson = (id: string, sort: number) => ({
  id,
  version: 1,
  topic_id: "past",
  tier_id: null,
  slug: id,
  name_en: id,
  name_vi: id,
  kind: "lesson" as const,
  focus: null,
  set_lesson_ids: [],
  status: "ready",
  sort_order: sort,
});

const catalog: Catalog = {
  tiers: [{ id: "t1", code: "a1a2", name_en: "A", name_vi: "A", band_label: null, sort_order: 1 }],
  topics: [{ id: "past", tier_id: "t1", slug: "past", name_en: "Past", name_vi: "QK", band_chip: null, skills: [], sort_order: 1 }],
  lessons: [lesson("l1", 1), lesson("l2", 2)],
  exercises: [
    exercise("e1", "l1", 1),
    exercise("e2", "l1", 2),
    exercise("e3", "l2", 1),
    exercise("q1", "l1", 9, { use_in_check: true, answers: ["B"] }),
    exercise("q2", "l2", 9, { use_in_check: true, answers: ["A"] }),
  ],
};

function memoryPorts(ai: { correct: boolean; noteVi: string } | null = null) {
  const progress = new Map<string, LessonProgress>();
  const mistakes: (OpenMistake & { resolved: boolean })[] = [];
  const checks: CheckRow[] = [];
  const xp = new Set<string>();
  const ports: GrammarPorts = {
    userId: "u1",
    now: () => new Date("2026-12-10T00:00:00Z"),
    content: { catalog: async () => catalog, lessonText: async () => ({ content_vi: null, content_en: null, high_band_examples: [] }) },
    progress: {
      byLesson: async () => progress,
      save: async (_, update: ProgressUpdate) =>
        void progress.set(update.lessonRef, {
          lesson_ref: update.lessonRef,
          current_index: update.currentIndex,
          answers: update.answers,
          correct_count: update.correctCount,
          completed_at: update.completedAt,
        }),
      reset: async (ref) => void progress.delete(ref),
    },
    mistakes: {
      listOpen: async () => mistakes.filter((mistake) => !mistake.resolved),
      countOpen: async () => mistakes.filter((mistake) => !mistake.resolved).length,
      recordWrong: async (_, wrong, shown) => {
        const old = mistakes.find((mistake) => mistake.exercise_ref === wrong.id);
        if (old) Object.assign(old, { wrong_count: old.wrong_count + 1, user_answer: shown, resolved: false });
        else
          mistakes.push({
            exercise_ref: wrong.id,
            lesson_ref: wrong.lessonId,
            user_answer: shown,
            wrong_count: 1,
            created_at: "",
            resolved: false,
          });
      },
      resolve: async (ref) => mistakes.filter((mistake) => mistake.exercise_ref === ref).forEach((mistake) => (mistake.resolved = true)),
    },
    checks: {
      latest: async (finishedOnly) => [...checks].reverse().find((row) => !finishedOnly || row.finished_at) ?? null,
      find: async (id) => checks.find((row) => row.id === id) ?? null,
      create: async (_, tier) => {
        checks.push({ id: `c${checks.length}`, start_tier: tier, reached_tier: tier, answers: [], finished_at: null, created_at: "" });
        return checks.at(-1)!;
      },
      update: async (id, patch) =>
        void Object.assign(
          checks.find((row) => row.id === id)!,
          patch,
        ),
    },
    learner: { explainLang: async () => "vi", setExplainLang: async () => {}, currentBand: async () => null },
    ai: { available: async () => true, checkAnswer: async () => ai },
    xp: { awardCorrectOnce: async (id) => !xp.has(id) && Boolean(xp.add(id)) },
  };
  return { ports, progress, mistakes };
}

describe("grammar", () => {
  it("records progress, pays XP once, completes a lesson and keeps a typo out of the record", async () => {
    const { ports, progress, mistakes } = memoryPorts();
    expect((await answerGrammar(ports, { lessonId: "l1", exerciseId: "e1", answer: "wend" })).verdict).toBe("typo");
    expect(progress.size + mistakes.length).toBe(0);
    expect((await answerGrammar(ports, { lessonId: "l1", exerciseId: "e1", answer: "went" })).xp).toBe(10);
    expect((await answerGrammar(ports, { lessonId: "l1", exerciseId: "e1", answer: "went" })).xp).toBe(0);
    await answerGrammar(ports, { lessonId: "l1", exerciseId: "e2", answer: "goed" });
    expect(progress.get("l1")).toMatchObject({ correct_count: 1, current_index: 2, completed_at: "2026-12-10T00:00:00.000Z" });
    expect((await grammarMistakePage(ports, {})).totalAll).toBe(1);
  });

  it("lets the AI accept an answer the local grader cannot, and resolves a mistake from the review list", async () => {
    const { ports, mistakes } = memoryPorts({ correct: true, noteVi: "ok" });
    await answerGrammar(memoryPorts().ports, { lessonId: "l1", exerciseId: "e2", answer: "goed" });
    mistakes.push({ exercise_ref: "e2", lesson_ref: "l1", user_answer: "goed", wrong_count: 1, created_at: "", resolved: false });
    const result = await answerGrammar(ports, { lessonId: "l1", exerciseId: "e2", answer: "had gone", fromMistakes: true });
    expect([result.verdict, result.aiNoteVi]).toEqual(["correct", "ok"]);
    expect(mistakes[0].resolved).toBe(true);
  });

  it("asks for the gap check first, then sends the learner to the first missed lesson", async () => {
    const { ports } = memoryPorts();
    expect((await grammarOverview(ports)).next).toEqual({ kind: "check" });
    const started = await startGrammarCheck(ports);
    expect(started.questions.map((question) => question.id)).toEqual(["q1", "q2"]);
    await answerGrammarCheck(ports, started.id, "q1", 1);
    const finished = await answerGrammarCheck(ports, started.id, "q2", 2);
    expect([finished.tierDone, finished.finished, finished.correct]).toEqual([true, true, 1]);
    expect(await nextGrammarLesson(ports)).toEqual({ topicSlug: "past", lessonSlug: "l2" });
  });
});
