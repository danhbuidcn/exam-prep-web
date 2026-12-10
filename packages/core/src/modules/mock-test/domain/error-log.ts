import type { AttemptAnswers, ErrorReason } from "@exam-prep/shared";
import { gradeQuestion } from "./scoring/bands";
import { guessReason } from "./scoring/grade-test";
import type { TestRow } from "./test-content";

export type ErrorItem = {
  attemptId: string;
  testId: string;
  testTitle: string;
  skill: string;
  number: number;
  questionId: string;
  prompt: string;
  groupType: string;
  given: string;
  correct: string;
  reason: ErrorReason;
  auto: boolean;
  explanation: string | null;
  evidence: string | null;
  pairs: { question: string; passage: string }[];
  submittedAt: string;
  options: { key: string; text: string }[] | null;
};

export type SubmittedRow = {
  id: string;
  test_ref: string | null;
  content_version: number | null;
  skill: string | null;
  answers: AttemptAnswers | null;
  parts: number[];
  submitted_at: string | null;
};

const givenText = (value: unknown) => (Array.isArray(value) ? value.join(", ") : typeof value === "string" ? value : "");

export function errorItemsOf(row: SubmittedRow, test: TestRow): ErrorItem[] {
  const answers = row.answers ?? {};
  const items: ErrorItem[] = [];
  for (const section of test.body.sections) {
    if (row.parts.length && !row.parts.includes(section.partNumber)) continue;
    for (const group of section.groups)
      for (const question of group.questions) {
        const selectCount = question.selectCount ?? 1;
        const value = answers[question.id]?.value;
        const accepted = selectCount > 1 ? question.answers.map((answer) => [answer]) : [question.answers];
        if (gradeQuestion({ answers: accepted, wordLimit: group.wordLimit, selectCount }, value) >= selectCount) continue;
        const choiceText = (key: string) => question.choices?.find((choice) => choice.key === key)?.text;
        const show = (shown: unknown) =>
          givenText(shown)
            .split(", ")
            .filter(Boolean)
            .map((key) => (choiceText(key) ? `${key}. ${choiceText(key)}` : key))
            .join(", ");
        items.push({
          attemptId: row.id,
          testId: test.id,
          testTitle: test.title,
          skill: row.skill ?? test.skill,
          number: question.number,
          questionId: question.id,
          prompt: question.prompt,
          groupType: group.type,
          given: show(value),
          correct: show(question.answers),
          reason: guessReason(question, answers[question.id], { unknownWords: new Set() }),
          auto: !answers[question.id]?.reason,
          explanation: question.explanation ?? null,
          evidence: question.evidenceSpan?.text ?? null,
          pairs: question.paraphrasePairs ?? [],
          submittedAt: row.submitted_at!,
          options: group.options ?? null,
        });
      }
  }
  return items;
}
