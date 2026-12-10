import { z } from "zod";
import { flattenQuestions, type FlatQuestion, type SpeakingTest } from "./prompts";
import { countWords, criteriaBand } from "./text";

export type ExamMode = "full" | "quick";
export const EXAM_CRITERIA = ["fluency", "lexical", "grammar", "pronunciation"] as const;
type Criterion = (typeof EXAM_CRITERIA)[number];

const TIMING: Record<1 | 2 | 3, { prepSeconds: number; speakSeconds: number }> = {
  1: { prepSeconds: 0, speakSeconds: 45 },
  2: { prepSeconds: 60, speakSeconds: 120 },
  3: { prepSeconds: 0, speakSeconds: 60 },
};

export type SpeakingExamQuestion = FlatQuestion & { prepSeconds: number; speakSeconds: number };
export type ExamPlan = { mode: ExamMode; testId: string; testName: string; questions: SpeakingExamQuestion[] };

const withTiming = (q: FlatQuestion, index: number): SpeakingExamQuestion => ({ ...q, index, ...TIMING[q.part] });

export function planExam(test: SpeakingTest, mode: ExamMode): ExamPlan {
  const all = flattenQuestions([...test.part1, test.part2, test.part3], [1, 2, 3]);
  const picked = mode === "full" ? all : [...all.filter((q) => q.part === 1).slice(0, 2), ...all.filter((q) => q.part === 3).slice(0, 1)];
  return { mode, testId: test.id, testName: test.name, questions: picked.map(withTiming) };
}

const band = z.coerce.number().min(0).max(9);
const text = z.string().trim();
export const examAnswerSchema = z.object({
  bands: z.object({ fluency: band, lexical: band, grammar: band, pronunciation: band }),
  comment: text.min(1),
  better_answer: text.min(1),
  mispronounced: z
    .array(z.object({ word: text, ipa: text.optional().catch(undefined), tip: text.catch("") }))
    .max(6)
    .catch([]),
});
export type ExamAnswerResult = z.infer<typeof examAnswerSchema> & { overall: number };

export const EXAM_ANSWER_JOB = "examiner_answer";
export type ExamAnswerDraft = z.infer<typeof examAnswerSchema>;
export type ExamAnswerOutcome =
  | { status: "done"; result: ExamAnswerResult }
  | { status: "too_short" }
  | { status: "noai" | "failed" }
  | { status: "quota"; scope: "global" | "user" | "provider" };

export type ExamAnswerInput = { part: 1 | 2 | 3; question: string; transcript: string; durationMs: number; lang: "vi" | "en" };

export function wordsPerMinute(transcript: string, durationMs: number): number | null {
  return durationMs > 0 ? Math.round(countWords(transcript) / (durationMs / 60_000)) : null;
}

export const examSummaryInput = z
  .array(z.object({ part: z.coerce.number().int().min(1).max(3), question: text, result: examAnswerSchema }))
  .min(1)
  .max(30);

export function summarizeExam(answers: z.infer<typeof examSummaryInput>) {
  const mean = (c: Criterion) => answers.reduce((s, a) => s + a.result.bands[c], 0) / answers.length;
  const bands = Object.fromEntries(EXAM_CRITERIA.map((c) => [c, criteriaBand([mean(c)])])) as Record<Criterion, number>;
  const overall = criteriaBand(EXAM_CRITERIA.map((c) => bands[c]));
  const focus = EXAM_CRITERIA.reduce((w, c) => (bands[c] < bands[w] ? c : w), EXAM_CRITERIA[0]);
  const weakestAnswer = answers.reduce((w, a) => (a.result.bands[focus] < w.result.bands[focus] ? a : w));
  const words = new Map<string, ExamAnswerResult["mispronounced"][number]>();
  for (const a of answers) for (const m of a.result.mispronounced) if (!words.has(m.word.toLowerCase())) words.set(m.word.toLowerCase(), m);
  return {
    bands,
    overall,
    focus: { criterion: focus, comment: weakestAnswer.result.comment },
    answers: answers.map((a) => ({
      part: a.part,
      question: a.question,
      overall: criteriaBand(EXAM_CRITERIA.map((c) => a.result.bands[c])),
      comment: a.result.comment,
      betterAnswer: a.result.better_answer,
    })),
    mispronounced: [...words.values()],
  };
}
