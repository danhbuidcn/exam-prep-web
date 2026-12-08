import { listOf, type ListSpec } from "@exam-prep/shared";
import type { UserContext } from "../../user-context";
import { check } from "../../db/check";
import { checkResults, grammarCatalog, latestCheck, myProgress, orderedLessons, practiceOf } from "./catalog";

/** L8 topic list: by tier then course order (the order of the tiers and of the topics inside them). All topics in one page (the page groups them by tier). */
export const GRAMMAR_TOPIC_LIST: ListSpec<{ name_en: string; name_vi: string; tier: string; skills: readonly string[] }> = {
  mode: "page",
  size: 100,
  text: (topic) => `${topic.name_en} ${topic.name_vi}`,
  filters: { tier: (topic) => topic.tier, skill: (topic) => topic.skills },
};

export async function grammarOverview(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const c = await grammarCatalog();
  const progress = await myProgress(ctx);
  const lastCheck = await latestCheck(ctx, true);
  const checked = checkResults(c, lastCheck);
  const lessons = orderedLessons(c);
  const done = (id: string) => Boolean(progress.get(id)?.completed_at);
  const mistakes = check<{ id: string }[]>(await ctx.db.from("grammar_mistakes").select("id").is("resolved_at", null));

  let next: { kind: "check" } | { kind: "lesson"; lessonId: string } | { kind: "allDone" } = { kind: "check" };
  if (lastCheck) {
    const gap = lessons.find((l) => checked.get(l.id) === false && !done(l.id));
    const todo = gap ?? lessons.find((l) => !done(l.id));
    next = todo ? { kind: "lesson", lessonId: todo.id } : { kind: "allDone" };
  }
  const nextLesson = next.kind === "lesson" ? lessons.find((l) => l.id === (next as { lessonId: string }).lessonId)! : null;
  const nextTopic = nextLesson ? c.topics.find((t) => t.id === nextLesson.topic_id)! : null;
  const currentTierId = nextTopic?.tier_id ?? c.tiers.find((t) => t.code === "a1a2")?.id;

  const tiers = c.tiers.map((tier) => {
    const topics = c.topics.filter((t) => t.tier_id === tier.id).map((topic) => {
      const own = lessons.filter((l) => l.topic_id === topic.id);
      return {
        ...topic,
        lessons: own.length,
        done: own.filter((l) => done(l.id)).length,
        mastered: own.length > 0 && own.every((l) => checked.get(l.id) === true),
      };
    });
    const sets = c.lessons.filter((l) => l.kind === "set" && l.tier_id === tier.id).map((s) => ({
      id: s.id, slug: s.slug, name_en: s.name_en, name_vi: s.name_vi, questions: practiceOf(c, s.id).length,
      done: done(s.id),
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
    doneLessons: lessons.filter((l) => done(l.id)).length,
    mistakes: mistakes.length,
    next: nextLesson && nextTopic
      ? { kind: "lesson" as const, topicSlug: nextTopic.slug, topicEn: nextTopic.name_en, topicVi: nextTopic.name_vi, lessonSlug: nextLesson.slug, lessonEn: nextLesson.name_en, lessonVi: nextLesson.name_vi, at: progress.get(nextLesson.id)?.current_index ?? 0, questions: practiceOf(c, nextLesson.id).length }
      : next,
    tiers,
  };
}

/** The lesson the learning road (F11) sends to: gaps found by the gap check first, else the first open lesson in study order. */
export async function nextGrammarLesson(ctx: UserContext): Promise<{ topicSlug: string; lessonSlug: string } | null> {
  const c = await grammarCatalog();
  const [progress, lastCheck] = await Promise.all([myProgress(ctx), latestCheck(ctx, true)]);
  const checked = checkResults(c, lastCheck);
  const lessons = orderedLessons(c);
  const done = (id: string) => Boolean(progress.get(id)?.completed_at);
  const lesson = lessons.find((l) => checked.get(l.id) === false && !done(l.id)) ?? lessons.find((l) => !done(l.id));
  const topic = lesson ? c.topics.find((t) => t.id === lesson.topic_id) : null;
  return lesson && topic ? { topicSlug: topic.slug, lessonSlug: lesson.slug } : null;
}

/**
 * F11 foundation units: the first lesson not done of the first topic in `topicSlugs` that has lessons
 * (all done → its first lesson, to practise again). No such topic → null (the caller falls back).
 */
export async function nextGrammarLessonIn(ctx: UserContext, topicSlugs: readonly string[]): Promise<{ topicSlug: string; lessonSlug: string } | null> {
  const c = await grammarCatalog();
  const lessons = orderedLessons(c);
  const progress = await myProgress(ctx);
  for (const slug of topicSlugs) {
    const topic = c.topics.find((t) => t.slug === slug);
    const own = topic ? lessons.filter((l) => l.topic_id === topic.id) : [];
    if (!topic || !own.length) continue;
    const lesson = own.find((l) => !progress.get(l.id)?.completed_at) ?? own[0];
    return { topicSlug: topic.slug, lessonSlug: lesson.slug };
  }
  return null;
}
