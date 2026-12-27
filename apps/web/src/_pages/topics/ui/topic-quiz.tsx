"use client";

import { useState } from "react";
import { cn, fill, playAnswerSound, spokenSentence } from "@/shared/lib";
import { Button, SayButton } from "@/shared/ui";
import type { Locale } from "@exam-prep/i18n";
import type { Lesson, Question } from "../model/types";

type Answers = (number | null)[];
type Tr = (key: string) => string;

export function Quiz({
  questions,
  answers,
  onAnswer,
  onDone,
  tr,
  locale,
}: {
  questions: Question[];
  answers: Answers;
  onAnswer: (q: number, option: number) => void;
  onDone: () => void;
  tr: Tr;
  locale: Locale;
}) {
  const first = answers.findIndex((a) => a === null);
  const [at, setAt] = useState(first < 0 ? 0 : first);
  const [showEvidence, setShowEvidence] = useState(false);
  const q = questions[at];
  const picked = answers[at] ?? null;
  if (!q) return null;
  const last = at === questions.length - 1;
  const spoken = spokenSentence(q.q, q.options[q.answer]);

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5" aria-label={fill(tr("topics.quizOf"), { n: at + 1, total: questions.length })}>
        {questions.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={String(i + 1)}
            aria-current={i === at}
            onClick={() => (setAt(i), setShowEvidence(false))}
            className={cn(
              "flex size-9 items-center justify-center rounded-full border text-sm font-medium",
              i === at && "border-primary text-primary-text",
              answers[i] !== null && i !== at && "bg-muted",
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="text-lg font-semibold">{q.q}</p>
      <ul className="space-y-2">
        {q.options.map((option, i) => {
          const right = picked !== null && i === q.answer;
          const wrong = picked === i && i !== q.answer;
          return (
            <li key={option}>
              <button
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  playAnswerSound(i === q.answer);
                  onAnswer(at, i);
                }}
                className={cn(
                  "min-h-12 w-full rounded-xl border bg-card px-4 py-2 text-left",
                  right && "border-green-600 bg-green-50 text-green-900",
                  wrong && "border-red-600 bg-red-50 text-red-900",
                )}
              >
                {option}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <section className="space-y-2 rounded-xl border bg-card p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{tr(picked === q.answer ? "topics.right" : "topics.wrong")}</p>
            {picked === q.answer && spoken && <SayButton text={spoken} locale={locale} />}
          </div>
          <p>{q.explain_vi}</p>
          {showEvidence ? (
            <blockquote className="border-l-2 pl-3 text-muted-foreground">{q.evidence}</blockquote>
          ) : (
            <button type="button" className="min-h-11 text-primary-text underline" onClick={() => setShowEvidence(true)}>
              {tr("topics.seeInLesson")}
            </button>
          )}
          <Button
            onClick={() => {
              setShowEvidence(false);
              if (last) onDone();
              else setAt(at + 1);
            }}
          >
            {tr(last ? "topics.toResult" : "topics.next")}
          </Button>
        </section>
      )}
    </div>
  );
}

export function Result({
  lesson,
  answers,
  tr,
  vi,
  children,
}: {
  lesson: Lesson;
  answers: Answers;
  tr: Tr;
  vi: boolean;
  children: React.ReactNode;
}) {
  const marks = lesson.questions.map((q, i) => answers[i] === q.answer);
  const right = marks.filter(Boolean).length;
  const total = lesson.questions.length;
  const pct = total ? Math.round((right / total) * 100) : 0;
  const skills = ["say", "understand", "polite"].map((skill) => {
    const own = lesson.questions.map((q, i) => ({ q, ok: marks[i] })).filter((x) => x.q.skill === skill);
    return { skill, right: own.filter((x) => x.ok).length, total: own.length };
  });

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border bg-card p-5 text-center">
        <p className="text-4xl font-bold">{fill(tr("topics.correctPct"), { n: pct })}</p>
        <p className="text-sm text-muted-foreground">{fill(tr("topics.correctOf"), { n: right, total })}</p>
      </section>
      <section className="space-y-2 rounded-2xl border bg-card p-4">
        <h2 className="text-sm font-semibold">{tr("topics.bySkill")}</h2>
        {skills
          .filter((s) => s.total)
          .map((s) => (
            <div key={s.skill} className="flex items-center justify-between text-sm">
              <span>{tr(`topics.skill.${s.skill}`)}</span>
              <span className="font-medium">
                {s.right}/{s.total}
              </span>
            </div>
          ))}
      </section>
      {lesson.speak && (
        <section className="space-y-2 rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-semibold">{tr("topics.speakTitle")}</h2>
          <p>{vi ? lesson.speak.q_vi : lesson.speak.q}</p>
          <p className="text-sm text-muted-foreground">
            {tr("topics.speakSample")}: {lesson.speak.sample}
          </p>
        </section>
      )}
      {children}
    </div>
  );
}
