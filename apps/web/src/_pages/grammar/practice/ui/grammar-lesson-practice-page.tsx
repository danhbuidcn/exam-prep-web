import { PracticeRunner } from "@/components/grammar/practice-runner";
import { lessonHref, type Exercise, type Lesson, type Mistake } from "@/components/grammar/shared";
import { getLocale, getOr404 } from "@/components/grammar/server";
import { roadNodeOf } from "@/components/road/road-node";
import { callApi } from "@/lib/api";
import { fill } from "@/lib/format";
import { t } from "@exam-prep/i18n";

export async function GrammarLessonPracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ topic: string; lesson: string }>;
  searchParams: Promise<{ mistakes?: string; from?: string; node?: string }>;
}) {
  const [{ topic, lesson: slug }, query] = await Promise.all([params, searchParams]);
  const base = `/ielts/grammar/${encodeURIComponent(topic)}/${encodeURIComponent(slug)}`;
  const [locale, lesson] = await Promise.all([
    getLocale(),
    getOr404<Lesson>(`/ielts/grammar/lessons/${encodeURIComponent(topic)}/${encodeURIComponent(slug)}`),
  ]);
  const roadNode = roadNodeOf(query);
  const title = lesson.topic ? `${lesson.topic.name_en} · ${fill(t(locale, "grammar.lessonN"), { n: lesson.slug })}` : lesson.name_en;
  const explainLang = lesson.explainLang === "en" ? "en" : "vi";

  if (query.mistakes) {
    const { items } = await callApi<{ items: Mistake[] }>("GET", "/ielts/grammar/mistakes");
    const own = items.filter((m) => m.lessonId === lesson.id);
    return (
      <PracticeRunner
        key="mistakes"
        locale={locale}
        explainLang={explainLang}
        mode="mistakes"
        title={`${t(locale, "grammar.mistakes")} · ${title}`}
        exitHref="/ielts/grammar/mistakes"
        items={own.map((m) => ({ lessonId: m.lessonId, exercise: m.exercise }))}
        prior={{}}
        nextHref={null}
      />
    );
  }

  const { exercises } = await getOr404<{ exercises: Exercise[] }>(`/ielts/grammar/exercises/${lesson.id}`);
  const nextHref = lesson.next ? lessonHref(lesson.next.topicSlug, lesson.next.lessonSlug, "lesson", "") : null;
  return (
    <PracticeRunner
      key="lesson"
      locale={locale}
      explainLang={explainLang}
      mode="lesson"
      title={title}
      exitHref={base}
      items={exercises.map((exercise) => ({ lessonId: lesson.id, exercise }))}
      prior={lesson.progress.answers}
      nextHref={nextHref}
      roadNode={roadNode}
    />
  );
}
