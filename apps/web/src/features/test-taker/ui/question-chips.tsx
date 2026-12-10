"use client";

import type { AttemptAnswers, TestQuestion, TestSection } from "@exam-prep/shared";
import { cn } from "@/shared/lib";
import { filled, numbersOf } from "../model/answer-counts";

export const sectionQuestions = (s: TestSection) => s.groups.flatMap((g) => g.questions);

export function QuestionChips({
  questions,
  answers,
  onPick,
  className,
  flaggedClassName,
}: {
  questions: TestQuestion[];
  answers: AttemptAnswers;
  onPick: (q: TestQuestion) => void;
  className: string;
  flaggedClassName: string;
}) {
  return questions.flatMap((q) =>
    numbersOf(q).map((n, i) => (
      <button
        key={n}
        type="button"
        onClick={() => onPick(q)}
        aria-label={String(n)}
        className={cn(
          className,
          filled(q, answers[q.id]) > i
            ? "border-primary bg-primary font-bold text-primary-foreground"
            : "border-input text-muted-foreground",
          answers[q.id]?.flagged && flaggedClassName,
        )}
      >
        {n}
      </button>
    )),
  );
}
