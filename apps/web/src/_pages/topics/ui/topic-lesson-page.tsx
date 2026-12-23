import { notFound } from "next/navigation";
import { toLocale } from "@exam-prep/i18n";
import { callApi, getProfile } from "@/shared/server";
import type { TopicDetail } from "../model/types";
import { TopicLesson } from "./topic-lesson";

export async function TopicLessonPage({ params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params;
  const index = Number(n) - 1;
  if (!/^[0-9a-f-]{36}$/.test(id) || !Number.isInteger(index) || index < 0 || index > 2) notFound();
  const [topic, profile] = await Promise.all([callApi<TopicDetail>("GET", `/ielts/topics/${id}`).catch(() => null), getProfile()]);
  const lesson = topic?.lessons[index];
  if (!topic || !lesson) notFound();
  return (
    <TopicLesson
      topicId={topic.id}
      index={index}
      lesson={lesson}
      hasNext={index < topic.lessons.length - 1}
      locale={toLocale(profile.locale)}
    />
  );
}
