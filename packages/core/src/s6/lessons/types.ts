// Static lesson content types (F5). Pure data: safe to import from the browser.
export type LessonTab = "w2" | "a1" | "g1" | "speaking" | "reading" | "listening";
export const LESSON_TABS: readonly LessonTab[] = ["w2", "a1", "g1", "speaking", "reading", "listening"];

/** Criterion tags used by `?criterion=` (links from S4 results). */
export type LessonCriterion = "task" | "coherence" | "lexical" | "grammar" | "fluency" | "pronunciation" | "reading" | "listening";

export type LessonLevel = "foundation" | "advanced";

export type ChoiceExercise = { kind: "choice"; id: string; prompt: string; options: string[]; answer: number; hint: string; why: string };
export type ShortExercise = { kind: "short"; id: string; prompt: string; accepted: string[]; hint: string; why: string };
export type DictationExercise = { kind: "dictation"; id: string; prompt: string; sentence: string; hint: string; why: string };
/** Free writing, checked by AI `lesson_check`. `task` is the instruction the AI grades against. */
export type OpenExercise = { kind: "open"; id: string; prompt: string; task: string; hint: string };
export type LessonExercise = ChoiceExercise | ShortExercise | DictationExercise | OpenExercise;

export type TeachStep = { kind: "teach"; id: string; text: string; more?: string[] };
export type LessonStep = TeachStep | LessonExercise;

export type LessonSection = { id: string; title: string; steps: LessonStep[] };

export type Lesson = {
  code: string;
  tab: LessonTab;
  title: string;
  description: string;
  level: LessonLevel;
  minutes: number;
  criteria: LessonCriterion[];
  goals: string[];
  sections: LessonSection[];
};

/** A step with its place in the lesson, in reading order. */
export type FlatStep = { index: number; section: number; step: LessonStep };
