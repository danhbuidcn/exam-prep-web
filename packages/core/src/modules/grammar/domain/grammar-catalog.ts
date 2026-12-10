import { AppError } from "@exam-prep/shared";
import type { GrammarTier } from "../../study";

export type Tier = { id: string; code: GrammarTier; name_en: string; name_vi: string; band_label: string | null; sort_order: number };
export type Topic = {
  id: string;
  tier_id: string;
  slug: string;
  name_en: string;
  name_vi: string;
  band_chip: string | null;
  skills: string[];
  sort_order: number;
};
export type Lesson = {
  id: string;
  version: number;
  topic_id: string | null;
  tier_id: string | null;
  slug: string;
  name_en: string;
  name_vi: string;
  kind: "lesson" | "set";
  focus: string | null;
  set_lesson_ids: string[];
  status: string;
  sort_order: number;
};
export type ExerciseRow = {
  id: string;
  lesson_id: string;
  sort_order: number;
  type: "recognition" | "fill" | "correct" | "transform";
  prompt: string;
  options: string[] | null;
  answers: string[];
  already_correct: boolean;
  explanation_vi: string | null;
  explanation_en: string | null;
  use_in_check: boolean;
};
export type LessonText = { content_vi: string | null; content_en: string | null; high_band_examples: string[] };

export type Catalog = { tiers: Tier[]; topics: Topic[]; lessons: Lesson[]; exercises: ExerciseRow[] };

export type LessonProgress = {
  lesson_ref: string;
  current_index: number;
  answers: Record<string, string>;
  correct_count: number;
  completed_at: string | null;
};

export type CheckAnswer = { exerciseRef: string; choice: number | null; correct: boolean };
export type CheckRow = {
  id: string;
  start_tier: string;
  reached_tier: string | null;
  answers: CheckAnswer[];
  finished_at: string | null;
  created_at: string;
};

export const SETS_TOPIC = "sets";

export function orderedLessons(catalog: Catalog): Lesson[] {
  const tierOrder = new Map(catalog.tiers.map((tier) => [tier.id, tier.sort_order]));
  const topicOf = new Map(catalog.topics.map((topic) => [topic.id, topic]));
  return catalog.lessons
    .filter((lesson) => lesson.kind === "lesson" && lesson.status === "ready")
    .sort((a, b) => {
      const ta = topicOf.get(a.topic_id!)!;
      const tb = topicOf.get(b.topic_id!)!;
      return tierOrder.get(ta.tier_id)! - tierOrder.get(tb.tier_id)! || ta.sort_order - tb.sort_order || a.sort_order - b.sort_order;
    });
}

export const practiceOf = (catalog: Catalog, lessonId: string) =>
  catalog.exercises
    .filter((exercise) => exercise.lesson_id === lessonId && !exercise.use_in_check)
    .sort((a, b) => a.sort_order - b.sort_order);

export function checkResults(catalog: Catalog, row: CheckRow | null): Map<string, boolean> {
  const results = new Map<string, boolean>();
  if (!row) return results;
  const lessonOf = new Map(
    catalog.exercises.filter((exercise) => exercise.use_in_check).map((exercise) => [exercise.id, exercise.lesson_id]),
  );
  for (const answer of row.answers) {
    const lesson = lessonOf.get(answer.exerciseRef);
    if (lesson) results.set(lesson, answer.correct);
  }
  return results;
}

export function findLesson(catalog: Catalog, topicSlug: string, lessonSlug: string): Lesson {
  if (topicSlug === SETS_TOPIC) {
    const set = catalog.lessons.find((lesson) => lesson.kind === "set" && lesson.id === lessonSlug);
    if (set) return set;
  }
  const topic = catalog.topics.find((candidate) => candidate.slug === topicSlug);
  const lesson = topic && catalog.lessons.find((candidate) => candidate.topic_id === topic.id && candidate.slug === lessonSlug);
  if (!lesson) throw new AppError("lesson_not_found");
  return lesson;
}

export function nextLessonToStudy(catalog: Catalog, progress: Map<string, LessonProgress>, lastCheck: CheckRow | null): Lesson | undefined {
  const checked = checkResults(catalog, lastCheck);
  const lessons = orderedLessons(catalog);
  const done = (id: string) => Boolean(progress.get(id)?.completed_at);
  return lessons.find((lesson) => checked.get(lesson.id) === false && !done(lesson.id)) ?? lessons.find((lesson) => !done(lesson.id));
}

export function publicExercise(exercise: ExerciseRow, reveal: boolean) {
  return {
    id: exercise.id,
    type: exercise.type,
    prompt: exercise.prompt,
    options: exercise.options,
    ...(reveal
      ? {
          answers: exercise.answers,
          alreadyCorrect: exercise.already_correct,
          explanationVi: exercise.explanation_vi,
          explanationEn: exercise.explanation_en,
        }
      : {}),
  };
}
