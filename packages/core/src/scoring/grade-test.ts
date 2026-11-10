import type { AttemptAnswer, AttemptAnswers, ErrorReason, TestBody, TestQuestion } from "@exam-prep/shared";
import { gradeQuestion } from "./index";

export type QuestionResult = { id: string; number: number; partNumber: number; points: number; max: number };
export type PartResult = { partNumber: number; score: number; max: number };
export type AttemptResult = { rawScore: number; maxScore: number; parts: PartResult[]; questions: QuestionResult[] };

const questionMax = (q: TestQuestion) => q.selectCount ?? 1;

/** Grades the answers against the test. `parts` limits scoring to those part numbers (practice by part). */
export function gradeAttempt(body: TestBody, answers: AttemptAnswers, parts?: number[]): AttemptResult {
  const questions: QuestionResult[] = [];
  const partResults: PartResult[] = [];
  for (const section of body.sections) {
    if (parts && parts.length && !parts.includes(section.partNumber)) continue;
    let score = 0;
    let max = 0;
    for (const group of section.groups) {
      for (const q of group.questions) {
        const selectCount = q.selectCount ?? 1;
        const points = gradeQuestion(
          { answers: selectCount > 1 ? q.answers.map((a) => [a]) : [q.answers], wordLimit: group.wordLimit, selectCount },
          answers[q.id]?.value,
        );
        questions.push({ id: q.id, number: q.number, partNumber: section.partNumber, points, max: questionMax(q) });
        score += points;
        max += questionMax(q);
      }
    }
    partResults.push({ partNumber: section.partNumber, score, max });
  }
  return {
    rawScore: partResults.reduce((a, p) => a + p.score, 0),
    maxScore: partResults.reduce((a, p) => a + p.max, 0),
    parts: partResults,
    questions,
  };
}

const words = (text: string) => text.toLowerCase().match(/\p{L}{4,}/gu) ?? [];

/**
 * Why a question was lost (F7). Rules in order, no AI:
 * blank → time_out; keyword not yet learned → unknown_word; a chosen option shares words with the
 * answer passage → trap; a paraphrase pair → paraphrase; otherwise trap.
 */
export function guessReason(q: TestQuestion, given: AttemptAnswer | undefined, ctx: { unknownWords: Set<string> }): ErrorReason {
  if (given?.reason) return given.reason;
  const value = given?.value;
  const blank = Array.isArray(value) ? value.length === 0 : !value || !value.trim();
  if (blank) return "time_out";
  if (q.keywords?.some((k) => ctx.unknownWords.has(k.toLowerCase()))) return "unknown_word";
  if (q.choices && q.evidenceSpan) {
    const chosen = (Array.isArray(value) ? value : [value as string]).map((k) => q.choices!.find((c) => c.key === k)?.text ?? "");
    const evidence = new Set(words(q.evidenceSpan.text));
    if (chosen.some((text) => words(text).some((w) => evidence.has(w)))) return "trap";
  }
  if (q.paraphrasePairs?.length) return "paraphrase";
  return "trap";
}
