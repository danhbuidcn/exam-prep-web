import { notFound } from "next/navigation";
import { lessonByCode, nextLesson } from "@exam-prep/core/src/s6/lessons/catalog";
import { LessonScreen } from "@/components/lessons/lesson-screen";
import { getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

const PRACTICE = { w2: "/ielts/writing", a1: "/ielts/writing", g1: "/ielts/writing", speaking: "/ielts/speaking", reading: "/ielts/mock-tests", listening: "/ielts/mock-tests" } as const;

export default async function LessonPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const lesson = lessonByCode(code);
  if (!lesson) notFound();
  const locale = toLocale((await getProfile()).locale);
  return <LessonScreen lesson={lesson} locale={locale} nextCode={nextLesson(code)?.code ?? null} practiceHref={PRACTICE[lesson.tab]} />;
}
