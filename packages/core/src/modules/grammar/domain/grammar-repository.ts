import type { ProgressUpdate } from "./grammar-answer";
import type { Catalog, CheckAnswer, CheckRow, LessonProgress, LessonText } from "./grammar-catalog";

export type ExplainLang = "vi" | "en";
export type OpenMistake = { exercise_ref: string; lesson_ref: string; user_answer: string; wrong_count: number; created_at: string };

export type GrammarContent = {
  catalog(): Promise<Catalog>;
  lessonText(id: string, version: number): Promise<LessonText>;
};

export type GrammarProgressRepository = {
  byLesson(): Promise<Map<string, LessonProgress>>;
  save(userId: string, update: ProgressUpdate): Promise<void>;
  reset(lessonRef: string): Promise<void>;
};

export type GrammarMistakeRepository = {
  listOpen(): Promise<OpenMistake[]>;
  countOpen(): Promise<number>;
  recordWrong(userId: string, exercise: { id: string; lessonId: string }, shown: string): Promise<void>;
  resolve(exerciseRef: string, at: Date): Promise<void>;
};

export type GrammarCheckRepository = {
  latest(finishedOnly: boolean): Promise<CheckRow | null>;
  find(id: string): Promise<CheckRow | null>;
  create(userId: string, tier: string): Promise<CheckRow>;
  update(id: string, patch: { answers?: CheckAnswer[]; reached_tier?: string; finished_at?: string }): Promise<void>;
};

export type GrammarLearner = {
  explainLang(userId: string): Promise<ExplainLang>;
  setExplainLang(userId: string, lang: ExplainLang): Promise<void>;
  currentBand(userId: string): Promise<number | null>;
};

export type GrammarAi = {
  available(): Promise<boolean>;
  checkAnswer(input: { prompt: string; answer: string; accepted: string[] }): Promise<{ correct: boolean; noteVi: string } | null>;
};

export type GrammarXpAwarder = { awardCorrectOnce(exerciseId: string): Promise<boolean> };
