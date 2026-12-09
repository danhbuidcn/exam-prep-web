import { LESSONS, flattenSteps, lessonsForCriterion, lessonsForTab } from "@exam-prep/core/src/s6/lessons/catalog";
import { LESSON_TABS, type Lesson, type LessonCriterion, type LessonTab } from "@exam-prep/core/src/s6/lessons/types";
import { LessonsList, type LessonCardData } from "@/components/lessons/list-view";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@exam-prep/i18n";

const CRITERIA: readonly LessonCriterion[] = [
  "task",
  "coherence",
  "lexical",
  "grammar",
  "fluency",
  "pronunciation",
  "reading",
  "listening",
];

function card(l: Lesson): LessonCardData {
  const flat = flattenSteps(l);
  return {
    code: l.code,
    title: l.title,
    description: l.description,
    level: l.level,
    minutes: l.minutes,
    tab: l.tab,
    parts: l.sections.length,
    sectionStarts: l.sections.map((_, s) => flat.find((f) => f.section === s)?.index ?? 0),
  };
}

export async function LessonsPage({ searchParams }: { searchParams: Promise<{ tab?: string; criterion?: string }> }) {
  const sp = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const tab: LessonTab = LESSON_TABS.find((x) => x === sp.tab) ?? "w2";
  const criterion = CRITERIA.find((c) => c === sp.criterion) ?? null;
  const shown = criterion ? lessonsForCriterion(criterion) : lessonsForTab(tab);
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">{t(locale, "s6.lessons.title")}</h1>
        <p className="text-muted-foreground">{t(locale, "s6.lessons.sub")}</p>
      </header>
      <LessonsList lessons={shown.map(card)} allLessons={LESSONS.map(card)} tab={tab} criterion={criterion} locale={locale} />
    </div>
  );
}
