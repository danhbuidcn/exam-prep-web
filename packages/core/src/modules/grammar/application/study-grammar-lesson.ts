import { AppError } from "@exam-prep/shared";
import { findLesson, orderedLessons, practiceOf, publicExercise } from "../domain/grammar-catalog";
import type { ExplainLang } from "../domain/grammar-repository";
import type { GrammarPorts } from "./grammar-ports";

export async function grammarTopic(ports: GrammarPorts, slug: string) {
  const catalog = await ports.content.catalog();
  const topic = catalog.topics.find((candidate) => candidate.slug === slug);
  if (!topic) throw new AppError("topic_not_found");
  const tier = catalog.tiers.find((candidate) => candidate.id === topic.tier_id)!;
  const progress = await ports.progress.byLesson();
  const lessons = catalog.lessons
    .filter((lesson) => lesson.topic_id === topic.id)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((lesson) => {
      const own = progress.get(lesson.id);
      return {
        id: lesson.id,
        slug: lesson.slug,
        name_en: lesson.name_en,
        name_vi: lesson.name_vi,
        focus: lesson.focus,
        status: lesson.status,
        questions: practiceOf(catalog, lesson.id).length,
        at: own?.current_index ?? 0,
        done: Boolean(own?.completed_at),
        correct: own?.correct_count ?? 0,
      };
    });
  return { topic, tier: { code: tier.code, name_en: tier.name_en, name_vi: tier.name_vi, band_label: tier.band_label }, lessons };
}

export async function grammarLesson(ports: GrammarPorts, topicSlug: string, lessonSlug: string) {
  const catalog = await ports.content.catalog();
  const lesson = findLesson(catalog, topicSlug, lessonSlug);
  const [text, explainLang, progress] = await Promise.all([
    ports.content.lessonText(lesson.id, lesson.version),
    ports.learner.explainLang(ports.userId),
    ports.progress.byLesson(),
  ]);
  const own = progress.get(lesson.id);
  const ordered = orderedLessons(catalog);
  const at = ordered.findIndex((candidate) => candidate.id === lesson.id);
  const next = at >= 0 ? ordered[at + 1] : undefined;
  const nextTopic = next && catalog.topics.find((topic) => topic.id === next.topic_id);
  const topic = catalog.topics.find((candidate) => candidate.id === lesson.topic_id);
  return {
    id: lesson.id,
    kind: lesson.kind,
    slug: lesson.slug,
    name_en: lesson.name_en,
    name_vi: lesson.name_vi,
    focus: lesson.focus,
    topic: topic ? { slug: topic.slug, name_en: topic.name_en, name_vi: topic.name_vi } : null,
    ...text,
    explainLang,
    aiAvailable: await ports.ai.available(),
    questions: practiceOf(catalog, lesson.id).length,
    progress: {
      at: own?.current_index ?? 0,
      done: Boolean(own?.completed_at),
      correct: own?.correct_count ?? 0,
      answers: own?.answers ?? {},
    },
    next: next && nextTopic ? { topicSlug: nextTopic.slug, lessonSlug: next.slug, name_en: next.name_en, name_vi: next.name_vi } : null,
  };
}

export const setExplainLang = (ports: GrammarPorts, lang: ExplainLang) => ports.learner.setExplainLang(ports.userId, lang);

export async function grammarExercises(ports: GrammarPorts, lessonId: string) {
  const [catalog, progress] = await Promise.all([ports.content.catalog(), ports.progress.byLesson()]);
  const own = progress.get(lessonId);
  const answered = own?.answers ?? {};
  return practiceOf(catalog, lessonId).map((exercise) => publicExercise(exercise, exercise.id in answered || Boolean(own?.completed_at)));
}

export async function sentenceCheckRequest(ports: GrammarPorts, lessonId: string, sentence: string) {
  const lesson = (await ports.content.catalog()).lessons.find((candidate) => candidate.id === lessonId);
  if (!lesson) throw new AppError("lesson_not_found");
  return { focus: `${lesson.name_en}: ${lesson.focus ?? ""}`, sentence: sentence.trim().slice(0, 400) };
}
