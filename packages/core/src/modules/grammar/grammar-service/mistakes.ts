import { listOf, type ListSpec } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { check } from "../../../platform/database/check-result";
import { grammarCatalog } from "./catalog";
import { publicExercise } from "./lesson";

export async function grammarMistakes(ctx: UserContext) {
  const c = await grammarCatalog();
  const rows = check<{ exercise_ref: string; lesson_ref: string; user_answer: string; wrong_count: number; created_at: string }[]>(
    await ctx.db
      .from("grammar_mistakes")
      .select("exercise_ref, lesson_ref, user_answer, wrong_count, created_at")
      .is("resolved_at", null)
      .order("created_at", { ascending: false }),
  );
  return rows.flatMap((r) => {
    const e = c.exercises.find((x) => x.id === r.exercise_ref);
    const lesson = c.lessons.find((l) => l.id === r.lesson_ref);
    if (!e || !lesson) return [];
    const topic = c.topics.find((t) => t.id === lesson.topic_id);
    return [
      {
        exercise: publicExercise(e, true),
        lessonId: lesson.id,
        lessonSlug: lesson.slug,
        lessonEn: lesson.name_en,
        lessonVi: lesson.name_vi,
        lessonKind: lesson.kind,
        topicSlug: topic?.slug ?? null,
        topicEn: topic?.name_en ?? null,
        topicVi: topic?.name_vi ?? null,
        userAnswer: r.user_answer,
        wrongCount: r.wrong_count,
      },
    ];
  });
}

export type GrammarMistake = Awaited<ReturnType<typeof grammarMistakes>>[number];

export const GRAMMAR_MISTAKE_LIST: ListSpec<GrammarMistake> = {
  mode: "more",
  size: 30,
  text: (m) => `${m.exercise.prompt} ${m.topicEn ?? ""} ${m.topicVi ?? ""} ${m.lessonEn} ${m.lessonVi}`,
  filters: { topic: (m) => m.topicSlug ?? "sets" },
};

export async function grammarMistakePage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const all = await grammarMistakes(ctx);
  const topics = new Map<string, { slug: string; en: string; vi: string }>();
  const lessonCounts: Record<string, number> = {};
  for (const m of all) {
    const slug = m.topicSlug ?? "sets";
    if (!topics.has(slug)) topics.set(slug, { slug, en: m.topicEn ?? m.lessonEn, vi: m.topicVi ?? m.lessonVi });
    lessonCounts[m.lessonId] = (lessonCounts[m.lessonId] ?? 0) + 1;
  }
  return { ...listOf(all, raw, GRAMMAR_MISTAKE_LIST), totalAll: all.length, lessonCounts, topics: [...topics.values()] };
}
