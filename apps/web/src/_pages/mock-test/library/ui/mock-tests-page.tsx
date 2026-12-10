import Link from "next/link";
import { ViewTabs, type IeltsTab } from "./ielts-tabs";
import { getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import { SpeakingTab } from "./speaking-tab";
import { WritingTab } from "./writing-tab";
import { Browse } from "./browse-section";
import { History } from "./history-section";
import { Search, pill } from "./library-shared";
import { Tests } from "./tests-section";

export async function MockTestsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const profile = await getProfile();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const tab: IeltsTab = query.tab === "history" || query.tab === "topic" || query.tab === "type" ? query.tab : "tests";
  const skill = query.skill === "listening" || query.skill === "writing" || query.skill === "speaking" ? query.skill : "reading";
  const readingModule =
    query.module === "general" || query.module === "academic" ? query.module : profile.ielts_module === "general" ? "general" : "academic";
  const href = (over: Search) => {
    const merged: Record<string, string | undefined> = {
      skill,
      module: readingModule,
      series: query.series,
      ...(skill === "writing" ? { by: query.by, topic: query.topic } : {}),
      ...over,
    };
    return `/ielts/mock-tests?${new URLSearchParams(Object.entries(merged).filter((e): e is [string, string] => Boolean(e[1])))}`;
  };
  const title =
    tab === "topic"
      ? tr("ieltsTopicTitle")
      : tab === "type"
        ? tr("ieltsTypeTitle")
        : tab === "history"
          ? tr("ieltsTabHistory")
          : tr("nav.mock-tests");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{tr("mockExamHint")}</p>
        </div>
        <Link
          href="/ielts/exam"
          className="inline-flex h-[52px] items-center rounded-2xl bg-primary px-6 text-base font-bold text-primary-foreground shadow-card hover:bg-primary/90 max-sm:w-full max-sm:justify-center"
        >
          {tr("ieltsTabExam")}
        </Link>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {tab === "tests" ? (
          <div className="flex max-w-full gap-1 overflow-x-auto scroll-fade-x rounded-full bg-muted p-1">
            {(["reading", "listening", "writing", "speaking"] as const).map((key) => (
              <Link
                key={key}
                href={href({ skill: key, series: undefined, by: undefined, topic: undefined, pick: undefined })}
                aria-current={skill === key ? "page" : undefined}
                className={pill(skill === key)}
              >
                {tr(`ielts${key.charAt(0).toUpperCase()}${key.slice(1)}`)}
              </Link>
            ))}
          </div>
        ) : (
          <span />
        )}
        {skill !== "writing" && skill !== "speaking" && <ViewTabs active={tab} locale={locale} />}
      </div>
      {tab === "history" && <History locale={locale} query={query} />}
      {tab === "topic" && <Browse by="topic" locale={locale} readingModule={readingModule} />}
      {tab === "type" && <Browse by="type" locale={locale} readingModule={readingModule} />}
      {tab === "tests" && skill === "writing" && <WritingTab locale={locale} module={readingModule} query={query} href={href} />}
      {tab === "tests" && skill === "speaking" && <SpeakingTab locale={locale} query={query} href={href} />}
      {tab === "tests" && (skill === "reading" || skill === "listening") && (
        <Tests locale={locale} skill={skill} module={readingModule} query={query} href={href} />
      )}
    </div>
  );
}
