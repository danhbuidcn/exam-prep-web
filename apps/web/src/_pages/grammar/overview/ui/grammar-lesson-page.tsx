import { LessonView } from "@/components/grammar/lesson-view";
import { PracticeBox } from "@/components/grammar/practice-box";
import { SentenceBox } from "@/components/grammar/sentence-box";
import { EXERCISE_TYPES, type Exercise, type Lesson } from "@/components/grammar/shared";
import { getLocale, getOr404 } from "@/components/grammar/server";
import { requireUser } from "@/lib/db/session";
import { t } from "@exam-prep/i18n";

export async function GrammarLessonPage({ params }: { params: Promise<{ topic: string; lesson: string }> }) {
  const { topic, lesson: slug } = await params;
  const base = `/ielts/grammar/${encodeURIComponent(topic)}/${encodeURIComponent(slug)}`;
  const [locale, lesson] = await Promise.all([
    getLocale(),
    getOr404<Lesson>(`/ielts/grammar/lessons/${encodeURIComponent(topic)}/${encodeURIComponent(slug)}`),
  ]);
  const user = await requireUser();
  const { exercises } = await getOr404<{ exercises: Exercise[] }>(`/ielts/grammar/exercises/${lesson.id}`);
  const counts = EXERCISE_TYPES.map((type) => [type, exercises.filter((e) => e.type === type).length] as const)
    .filter(([, n]) => n > 0)
    .map(([type, n]) => `${n} ${t(locale, `grammar.type.${type}`)}`)
    .join(" · ");
  const back = lesson.topic
    ? { href: `/ielts/grammar/${lesson.topic.slug}`, label: lesson.topic.name_en }
    : { href: "/ielts/grammar", label: t(locale, "grammar.title") };
  return (
    <LessonView lesson={lesson} locale={locale} back={back} userId={user.id}>
      <PracticeBox
        locale={locale}
        lessonId={lesson.id}
        base={base}
        questions={lesson.questions}
        at={lesson.progress.at}
        done={lesson.progress.done}
        correct={lesson.progress.correct}
        counts={counts}
      />
      {lesson.kind === "lesson" && <SentenceBox locale={locale} lessonId={lesson.id} name={lesson.topic?.name_en ?? lesson.name_en} />}
    </LessonView>
  );
}
