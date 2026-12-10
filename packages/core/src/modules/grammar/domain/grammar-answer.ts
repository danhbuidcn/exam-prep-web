import { gradeGrammarAnswer } from "../../study";
import { practiceOf, type Catalog, type ExerciseRow, type LessonProgress } from "./grammar-catalog";

export const ALREADY_CORRECT_ANSWER = "__ok__";
export const GRAMMAR_CORRECT_XP = 10;

export type GrammarVerdict = "correct" | "wrong" | "typo";
export type LocalGrade = { verdict: GrammarVerdict } | { verdict: "ask_ai" };

export function gradeLocally(exercise: ExerciseRow, answer: string, alreadyCorrect: boolean, retry: boolean): LocalGrade {
  if (exercise.type === "recognition") return { verdict: answer.trim().toUpperCase() === exercise.answers[0] ? "correct" : "wrong" };
  if (exercise.type === "correct" && alreadyCorrect) return { verdict: exercise.already_correct ? "correct" : "wrong" };
  const verdict = gradeGrammarAnswer(answer, exercise.answers);
  if (verdict === "correct") return { verdict };
  if (verdict === "typo") return { verdict: retry ? "wrong" : "typo" };
  if (exercise.type === "correct" && exercise.already_correct) return { verdict: "wrong" };
  return { verdict: "ask_ai" };
}

export type ProgressUpdate = {
  lessonRef: string;
  contentVersion: number;
  answers: Record<string, string>;
  correctCount: number;
  currentIndex: number;
  completedAt: string | null;
};

export function progressAfterAnswer(
  catalog: Catalog,
  exercise: ExerciseRow,
  previous: LessonProgress | undefined,
  shown: string,
  correct: boolean,
  now: Date,
): ProgressUpdate | null {
  const list = practiceOf(catalog, exercise.lesson_id);
  const answers = { ...(previous?.answers ?? {}) };
  const first = !(exercise.id in answers);
  if (!first && previous?.completed_at) return null;
  answers[exercise.id] = correct ? `+${shown}` : `-${shown}`;
  const index = Math.max(previous?.current_index ?? 0, list.findIndex((candidate) => candidate.id === exercise.id) + 1);
  const complete = list.every((candidate) => candidate.id in answers);
  return {
    lessonRef: exercise.lesson_id,
    contentVersion: catalog.lessons.find((lesson) => lesson.id === exercise.lesson_id)!.version,
    answers,
    correctCount: Object.values(answers).filter((answer) => answer.startsWith("+")).length,
    currentIndex: Math.min(index, list.length),
    completedAt: complete ? (previous?.completed_at ?? now.toISOString()) : null,
  };
}
