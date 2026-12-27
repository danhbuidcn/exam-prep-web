"use client";

import Link from "next/link";
import { useState } from "react";
import { t, type Locale } from "@exam-prep/i18n";
import { saveTopicProgressAction } from "@/shared/api";
import { cn } from "@/shared/lib";
import { Button, TakeHeader } from "@/shared/ui";
import type { Lesson, TopicStep } from "../model/types";
import { Learn } from "./topic-learn";
import { Quiz, Result } from "./topic-quiz";

type Tab = "learn" | "practice" | "quiz" | "result";
const TABS: Tab[] = ["learn", "practice", "quiz", "result"];

const tabOf = (step: TopicStep): Tab => (step === "roleplay" ? "learn" : step);

export function TopicLesson({
  topicId,
  index,
  lesson,
  hasNext,
  locale,
}: {
  topicId: string;
  index: number;
  lesson: Lesson;
  hasNext: boolean;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const vi = locale === "vi";
  const [tab, setTab] = useState<Tab>(tabOf(lesson.step));
  const [answers, setAnswers] = useState<(number | null)[]>(lesson.questions.map((_, i) => lesson.answers[i] ?? null));

  const save = (step: Tab, next: (number | null)[], completed = false) =>
    void saveTopicProgressAction(topicId, index, { step, answers: next, completed }).catch(() => undefined);
  const go = (next: Tab) => {
    setTab(next);
    save(next, answers, next === "result");
  };
  const answer = (q: number, option: number) => {
    const next = answers.map((a, i) => (i === q ? option : a));
    setAnswers(next);
    save("quiz", next);
  };

  const learnLabel = lesson.kind === "phrases" ? "tabPhrases" : lesson.kind === "dialogue" ? "tabDialogue" : "tabRoleplay";
  const label = (tabKey: Tab) => (tabKey === "learn" ? tr(`topics.${learnLabel}`) : tr(`topics.step.${tabKey}`));

  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={{ label: tr("topics.toTopic"), href: `/ielts/topics/${topicId}` }}
        title={vi ? lesson.title_vi : lesson.title}
        titleClassName="min-w-0 flex-1 truncate"
        below={
          <div role="tablist" className="flex gap-1 overflow-x-auto px-3 pb-2 sm:px-6">
            {TABS.map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => go(k)}
                className={cn(
                  "min-h-11 shrink-0 rounded-full px-4 text-sm font-medium",
                  tab === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {label(k)}
              </button>
            ))}
          </div>
        }
      />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 p-4 sm:p-6">
        {tab === "learn" && <Learn lesson={lesson} tr={tr} vi={vi} />}
        {tab === "practice" && (
          <section className="space-y-3 rounded-2xl border bg-card p-5 text-center">
            <p className="text-muted-foreground">{tr("topics.practiceLead")}</p>
            <Button nativeButton={false} render={<Link href={`/ielts/shadowing/dt-${topicId}-${index}`} />}>
              {tr("topics.practiceGo")}
            </Button>
          </section>
        )}
        {tab === "quiz" && (
          <Quiz questions={lesson.questions} answers={answers} onAnswer={answer} onDone={() => go("result")} tr={tr} locale={locale} />
        )}
        {tab === "result" && (
          <Result lesson={lesson} answers={answers} tr={tr} vi={vi}>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => go("quiz")}>
                {tr("topics.retry")}
              </Button>
              {hasNext ? (
                <Button nativeButton={false} render={<Link href={`/ielts/topics/${topicId}/${index + 2}`} />}>
                  {tr("topics.nextLesson")}
                </Button>
              ) : (
                <Button nativeButton={false} render={<Link href={`/ielts/topics/${topicId}`} />}>
                  {tr("topics.toTopic")}
                </Button>
              )}
            </div>
          </Result>
        )}
      </main>
    </div>
  );
}
