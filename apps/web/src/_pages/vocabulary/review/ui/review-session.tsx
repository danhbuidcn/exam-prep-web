"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import { ROAD_HREF } from "@/entities/learning-road";
import { EmptyCard } from "@/features/vocabulary";
import { t, type Locale } from "@exam-prep/i18n";
import { useReviewSession, type ReviewSessionData } from "../model/use-review-session";
import { ChoiceExercise, FlipExercise, IntroExercise, type ExerciseProps } from "./review-exercises";
import { ReviewFeedback } from "./review-feedback";
import { ReviewFrame } from "./review-frame";
import { SentenceExercise, TypingExercise } from "./review-inputs";
import { ReviewSummary } from "./review-summary";

const EXERCISES: Record<string, ComponentType<ExerciseProps>> = {
  intro: IntroExercise,
  flip: FlipExercise,
  choice: ChoiceExercise,
  typing: TypingExercise,
  sentence: SentenceExercise,
};

export function Session({ session, locale, roadNode = null }: { session: ReviewSessionData; locale: Locale; roadNode?: string | null }) {
  const tr = (key: string) => t(locale, key);
  const review = useReviewSession(session, locale);
  const { steps } = session;
  const { step, finished, retry, feedback } = review;
  const frame = (children: React.ReactNode) => (
    <ReviewFrame review={review} stepCount={steps.length} locale={locale} roadNode={roadNode}>
      {children}
    </ReviewFrame>
  );

  if (!steps.length) {
    return frame(
      <EmptyCard text={tr("vocab.s.empty")}>
        <Link
          href={roadNode ? ROAD_HREF : "/ielts/vocab"}
          className="inline-flex h-12 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          {roadNode ? tr("road.exit") : tr("vocab.s.home")}
        </Link>
      </EmptyCard>,
    );
  }

  if (finished || !step) {
    return frame(
      <ReviewSummary
        steps={steps}
        firstTry={review.firstTry}
        answered={review.answered}
        xp={review.xp}
        locale={locale}
        roadNode={roadNode}
      />,
    );
  }

  const label =
    step.exercise === "intro"
      ? tr("vocab.ex.intro")
      : [tr(`vocab.ex.${step.exercise}`), tr(`vocab.mode.${step.direction}`), retry ? tr("vocab.s.retry") : null]
          .filter(Boolean)
          .join(" · ");
  const Exercise = EXERCISES[step.exercise];

  return frame(
    <section className="flex flex-col gap-3.5 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      {Exercise && <Exercise step={step} review={review} locale={locale} />}
      {feedback && <ReviewFeedback feedback={feedback} step={step} review={review} locale={locale} />}
    </section>,
  );
}
