import { notFound } from "next/navigation";
import { lessonByCode, nextLesson } from "@exam-prep/core/src/modules/lesson/domain/catalog";
import { LessonScreen } from "./lesson-screen";
import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

const PRACTICE = {
  w2: "/ielts/mock-tests?skill=writing",
  a1: "/ielts/mock-tests?skill=writing",
  g1: "/ielts/mock-tests?skill=writing",
  speaking: "/ielts/mock-tests?skill=speaking",
  reading: "/ielts/mock-tests",
  listening: "/ielts/mock-tests?skill=listening",
} as const;

export async function LessonPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const locale = toLocale((await getProfile()).locale);
  const lesson = lessonByCode(code, locale);
  if (!lesson) notFound();
  return (
    <LessonScreen lesson={lesson} locale={locale} nextCode={nextLesson(code, locale)?.code ?? null} practiceHref={PRACTICE[lesson.tab]} />
  );
}
