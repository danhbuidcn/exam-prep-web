import { listOf, type ListSpec } from "@exam-prep/shared";
import { checkResults, nextLessonToStudy, orderedLessons, practiceOf } from "../domain/grammar-catalog";
import type { GrammarPorts } from "./grammar-ports";

export const GRAMMAR_TOPIC_LIST: ListSpec<{ name_en: string; name_vi: string; tier: string; skills: readonly string[] }> = {
  mode: "page",
  size: 100,
  text: (topic) => `${topic.name_en} ${topic.name_vi}`,
  filters: { tier: (topic) => topic.tier, skill: (topic) => topic.skills },
};

type NextStep = { kind: "check" } | { kind: "allDone" };

export async function grammarOverview(ports: GrammarPorts, raw: Record<string, string | undefined> = {}) {
  const [catalog, progress, lastCheck, mistakes] = await Promise.all([
    ports.content.catalog(),
    ports.progress.byLesson(),
    ports.checks.latest(true),
    ports.mistakes.countOpen(),
  ]);
  const checked = checkResults(catalog, lastCheck);
  const lessons = orderedLessons(catalog);
  const done = (id: string) => Boolean(progress.get(id)?.completed_at);
  const nextLesson = lastCheck ? nextLessonToStudy(catalog, progress, lastCheck) : undefined;
  const nextTopic = nextLesson ? catalog.topics.find((topic) => topic.id === nextLesson.topic_id)! : null;
  const fallback: NextStep = lastCheck ? { kind: "allDone" } : { kind: "check" };
  const currentTierId = nextTopic?.tier_id ?? catalog.tiers.find((tier) => tier.code === "a1a2")?.id;

  const tiers = catalog.tiers.map((tier) => {
    const topics = catalog.topics
      .filter((topic) => topic.tier_id === tier.id)
      .map((topic) => {
        const own = lessons.filter((lesson) => lesson.topic_id === topic.id);
        return {
          ...topic,
          lessons: own.length,
          done: own.filter((lesson) => done(lesson.id)).length,
          mastered: own.length > 0 && own.every((lesson) => checked.get(lesson.id) === true),
        };
      });
    const sets = catalog.lessons
      .filter((lesson) => lesson.kind === "set" && lesson.tier_id === tier.id)
      .map((set) => ({
        id: set.id,
        slug: set.slug,
        name_en: set.name_en,
        name_vi: set.name_vi,
        questions: practiceOf(catalog, set.id).length,
        done: done(set.id),
      }));
    return { ...tier, topics, sets, current: tier.id === currentTierId };
  });
  const list = listOf(
    tiers.flatMap((tier) => tier.topics.map((topic) => ({ ...topic, tier: tier.code }))),
    raw,
    GRAMMAR_TOPIC_LIST,
  );
  return {
    list,
    lastCheckId: lastCheck?.id ?? null,
    totalLessons: lessons.length,
    doneLessons: lessons.filter((lesson) => done(lesson.id)).length,
    mistakes,
    next:
      nextLesson && nextTopic
        ? {
            kind: "lesson" as const,
            topicSlug: nextTopic.slug,
            topicEn: nextTopic.name_en,
            topicVi: nextTopic.name_vi,
            lessonSlug: nextLesson.slug,
            lessonEn: nextLesson.name_en,
            lessonVi: nextLesson.name_vi,
            at: progress.get(nextLesson.id)?.current_index ?? 0,
            questions: practiceOf(catalog, nextLesson.id).length,
          }
        : fallback,
    tiers,
  };
}

export async function nextGrammarLesson(ports: GrammarPorts): Promise<{ topicSlug: string; lessonSlug: string } | null> {
  const [catalog, progress, lastCheck] = await Promise.all([ports.content.catalog(), ports.progress.byLesson(), ports.checks.latest(true)]);
  const lesson = nextLessonToStudy(catalog, progress, lastCheck);
  const topic = lesson ? catalog.topics.find((candidate) => candidate.id === lesson.topic_id) : null;
  return lesson && topic ? { topicSlug: topic.slug, lessonSlug: lesson.slug } : null;
}

export async function nextGrammarLessonIn(
  ports: GrammarPorts,
  topicSlugs: readonly string[],
): Promise<{ topicSlug: string; lessonSlug: string } | null> {
  const [catalog, progress] = await Promise.all([ports.content.catalog(), ports.progress.byLesson()]);
  const lessons = orderedLessons(catalog);
  for (const slug of topicSlugs) {
    const topic = catalog.topics.find((candidate) => candidate.slug === slug);
    const own = topic ? lessons.filter((lesson) => lesson.topic_id === topic.id) : [];
    if (!topic || !own.length) continue;
    const lesson = own.find((candidate) => !progress.get(candidate.id)?.completed_at) ?? own[0];
    return { topicSlug: topic.slug, lessonSlug: lesson.slug };
  }
  return null;
}
