import { listOf, type ListSpec } from "@exam-prep/shared";
import { SETS_TOPIC, publicExercise } from "../domain/grammar-catalog";
import type { GrammarPorts } from "./grammar-ports";

export async function grammarMistakes(ports: GrammarPorts) {
  const [catalog, rows] = await Promise.all([ports.content.catalog(), ports.mistakes.listOpen()]);
  return rows.flatMap((row) => {
    const exercise = catalog.exercises.find((candidate) => candidate.id === row.exercise_ref);
    const lesson = catalog.lessons.find((candidate) => candidate.id === row.lesson_ref);
    if (!exercise || !lesson) return [];
    const topic = catalog.topics.find((candidate) => candidate.id === lesson.topic_id);
    return [
      {
        exercise: publicExercise(exercise, true),
        lessonId: lesson.id,
        lessonSlug: lesson.slug,
        lessonEn: lesson.name_en,
        lessonVi: lesson.name_vi,
        lessonKind: lesson.kind,
        topicSlug: topic?.slug ?? null,
        topicEn: topic?.name_en ?? null,
        topicVi: topic?.name_vi ?? null,
        userAnswer: row.user_answer,
        wrongCount: row.wrong_count,
      },
    ];
  });
}

export type GrammarMistake = Awaited<ReturnType<typeof grammarMistakes>>[number];

export const GRAMMAR_MISTAKE_LIST: ListSpec<GrammarMistake> = {
  mode: "more",
  size: 30,
  text: (mistake) => `${mistake.exercise.prompt} ${mistake.topicEn ?? ""} ${mistake.topicVi ?? ""} ${mistake.lessonEn} ${mistake.lessonVi}`,
  filters: { topic: (mistake) => mistake.topicSlug ?? SETS_TOPIC },
};

export async function grammarMistakePage(ports: GrammarPorts, raw: Record<string, string | undefined>) {
  const all = await grammarMistakes(ports);
  const topics = new Map<string, { slug: string; en: string; vi: string }>();
  const lessonCounts: Record<string, number> = {};
  for (const mistake of all) {
    const slug = mistake.topicSlug ?? SETS_TOPIC;
    if (!topics.has(slug)) topics.set(slug, { slug, en: mistake.topicEn ?? mistake.lessonEn, vi: mistake.topicVi ?? mistake.lessonVi });
    lessonCounts[mistake.lessonId] = (lessonCounts[mistake.lessonId] ?? 0) + 1;
  }
  return { ...listOf(all, raw, GRAMMAR_MISTAKE_LIST), totalAll: all.length, lessonCounts, topics: [...topics.values()] };
}
