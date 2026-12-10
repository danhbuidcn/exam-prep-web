import { AppError } from "@exam-prep/shared";
import {
  ALREADY_CORRECT_ANSWER,
  GRAMMAR_CORRECT_XP,
  gradeLocally,
  progressAfterAnswer,
  type GrammarVerdict,
} from "../domain/grammar-answer";
import type { ExerciseRow } from "../domain/grammar-catalog";
import type { GrammarPorts } from "./grammar-ports";

const AI_ANSWER_CHARS = 300;

export type GrammarAnswerResult = {
  verdict: GrammarVerdict;
  answers: string[];
  alreadyCorrect: boolean;
  explanationVi: string | null;
  explanationEn: string | null;
  aiNoteVi?: string;
  xp: number;
};

export type GrammarAnswerInput = {
  lessonId: string;
  exerciseId: string;
  answer: string;
  alreadyCorrect?: boolean;
  retry?: boolean;
  fromMistakes?: boolean;
};

async function grade(ports: GrammarPorts, exercise: ExerciseRow, input: GrammarAnswerInput) {
  const local = gradeLocally(exercise, input.answer, Boolean(input.alreadyCorrect), Boolean(input.retry));
  if (local.verdict !== "ask_ai") return { verdict: local.verdict };
  const ai = await ports.ai.checkAnswer({
    prompt: exercise.prompt,
    answer: input.answer.trim().slice(0, AI_ANSWER_CHARS),
    accepted: exercise.answers,
  });
  return ai ? { verdict: ai.correct ? ("correct" as const) : ("wrong" as const), aiNoteVi: ai.noteVi } : { verdict: "wrong" as const };
}

export async function answerGrammar(ports: GrammarPorts, input: GrammarAnswerInput): Promise<GrammarAnswerResult> {
  const catalog = await ports.content.catalog();
  const exercise = catalog.exercises.find(
    (candidate) => candidate.id === input.exerciseId && candidate.lesson_id === input.lessonId && !candidate.use_in_check,
  );
  if (!exercise) throw new AppError("exercise_not_found");
  const graded = await grade(ports, exercise, input);
  if (graded.verdict === "typo")
    return { verdict: "typo", answers: [], alreadyCorrect: false, explanationVi: null, explanationEn: null, xp: 0 };

  const shown = input.alreadyCorrect ? ALREADY_CORRECT_ANSWER : input.answer;
  const correct = graded.verdict === "correct";
  let xp = 0;
  if (correct) {
    if (await ports.xp.awardCorrectOnce(exercise.id)) xp = GRAMMAR_CORRECT_XP;
    if (input.fromMistakes) await ports.mistakes.resolve(exercise.id, ports.now());
  } else {
    await ports.mistakes.recordWrong(ports.userId, { id: exercise.id, lessonId: exercise.lesson_id }, shown);
  }

  if (!input.fromMistakes) {
    const previous = (await ports.progress.byLesson()).get(exercise.lesson_id);
    const update = progressAfterAnswer(catalog, exercise, previous, shown, correct, ports.now());
    if (update) await ports.progress.save(ports.userId, update);
  }
  return {
    verdict: graded.verdict,
    answers: exercise.answers,
    alreadyCorrect: exercise.already_correct,
    explanationVi: exercise.explanation_vi,
    explanationEn: exercise.explanation_en,
    aiNoteVi: "aiNoteVi" in graded ? graded.aiNoteVi : undefined,
    xp,
  };
}

export const resetGrammarLesson = (ports: GrammarPorts, lessonId: string) => ports.progress.reset(lessonId);
