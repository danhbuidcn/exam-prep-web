import "server-only";
import { callApi } from "@/shared/server";
import type { Lang, Lesson, Mistake } from "@/features/grammar";

const lessonApiPath = (mistake: Pick<Mistake, "topicSlug" | "lessonSlug" | "lessonKind" | "lessonId">) =>
  mistake.lessonKind === "set" || !mistake.topicSlug
    ? `/ielts/grammar/lessons/sets/${mistake.lessonId}`
    : `/ielts/grammar/lessons/${mistake.topicSlug}/${mistake.lessonSlug}`;

export async function explainLangOf(mistakes: Mistake[], fallback: Lang): Promise<Lang> {
  if (!mistakes.length) return fallback;
  const lesson = await callApi<Lesson>("GET", lessonApiPath(mistakes[0]));
  return lesson.explainLang === "en" ? "en" : "vi";
}
