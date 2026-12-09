import "server-only";
import { notFound } from "next/navigation";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@exam-prep/i18n";
import type { Lang, Lesson, Mistake } from "./shared";

export async function getOr404<T>(path: string): Promise<T> {
  try {
    return await callApi<T>("GET", path);
  } catch (e) {
    if (e instanceof Error && / failed: (404|400)$/.test(e.message)) notFound();
    throw e;
  }
}

export const getLocale = async () => toLocale((await getProfile()).locale);

export const lessonApiPath = (m: Pick<Mistake, "topicSlug" | "lessonSlug" | "lessonKind" | "lessonId">) =>
  m.lessonKind === "set" || !m.topicSlug
    ? `/ielts/grammar/lessons/sets/${m.lessonId}`
    : `/ielts/grammar/lessons/${m.topicSlug}/${m.lessonSlug}`;

export async function explainLangOf(mistakes: Mistake[], fallback: Lang): Promise<Lang> {
  if (!mistakes.length) return fallback;
  const lesson = await callApi<Lesson>("GET", lessonApiPath(mistakes[0]));
  return lesson.explainLang === "en" ? "en" : "vi";
}
