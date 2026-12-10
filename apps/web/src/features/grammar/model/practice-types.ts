import type { AnswerResult, Exercise } from "../ui/grammar-shared";

export type PracticeItem = { lessonId: string; exercise: Exercise };
export type Done = {
  ok: boolean;
  answer: string;
  answers: string[];
  alreadyCorrect: boolean;
  explanationVi: string | null;
  explanationEn: string | null;
};
export type PracticeFeedback = { kind: "typo" } | { kind: "final"; result: AnswerResult };
export const LETTERS = "ABCD";
