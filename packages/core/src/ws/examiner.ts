// AI speaking examiner: asks Part 1 → 2 → 3 (or a 3-question quick round), grades each spoken answer right away,
// and sums the answers into one result. No database: the screen keeps the round and sends each answer.
import { z } from "zod";
import { askNow, registerHandler, type JobHandler } from "../ai/jobs";
import { quotaStatus } from "../ai/budget";
import { SPEAKING_GUIDE, langNote } from "./ai-handlers";
import { flattenQuestions, speakingTests, type FlatQuestion, type SpeakingTest } from "./prompts-repo";
import { today } from "./jobs-state";
import { countWords, criteriaBand, SPEAKING_MIN_WORDS } from "./text";

export type ExamMode = "full" | "quick";
export const EXAM_CRITERIA = ["fluency", "lexical", "grammar", "pronunciation"] as const;
type Criterion = (typeof EXAM_CRITERIA)[number];

/** Seconds the learner may think and speak, by part (IELTS: Part 2 = 1 min to prepare, up to 2 min to speak). */
const TIMING: Record<1 | 2 | 3, { prepSeconds: number; speakSeconds: number }> = {
  1: { prepSeconds: 0, speakSeconds: 45 },
  2: { prepSeconds: 60, speakSeconds: 120 },
  3: { prepSeconds: 0, speakSeconds: 60 },
};

export type SpeakingExamQuestion = FlatQuestion & { prepSeconds: number; speakSeconds: number };
export type ExamPlan = { mode: ExamMode; testId: string; testName: string; questions: SpeakingExamQuestion[] };

const withTiming = (q: FlatQuestion, index: number): SpeakingExamQuestion => ({ ...q, index, ...TIMING[q.part] });

/**
 * Full: every question of the test, Part 1 → 2 → 3 (~12 min).
 * Quick: 2 questions of Part 1 and 1 of Part 3 (~5 min), no cue card, so there is no preparation time.
 */
export function planExam(test: SpeakingTest, mode: ExamMode): ExamPlan {
  const all = flattenQuestions([...test.part1, test.part2, test.part3], [1, 2, 3]);
  const picked = mode === "full" ? all : [...all.filter((q) => q.part === 1).slice(0, 2), ...all.filter((q) => q.part === 3).slice(0, 1)];
  return { mode, testId: test.id, testName: test.name, questions: picked.map(withTiming) };
}

/** `testId` picks a test; otherwise one per calendar day (the same round all day, a new one tomorrow). */
export async function startSpeakingExam(input: { mode: ExamMode; testId?: string; day?: string }): Promise<ExamPlan> {
  const tests = await speakingTests();
  if (!tests.length) throw new Error("No speaking tests");
  const chosen = input.testId ? tests.find((t) => t.id === input.testId) : undefined;
  const day = input.day ?? today();
  const dayNumber = Math.floor(Date.parse(day) / 86_400_000);
  return planExam(chosen ?? tests[((dayNumber % tests.length) + tests.length) % tests.length], input.mode);
}

// ---- grading one answer ----

const band = z.coerce.number().min(0).max(9);
const text = z.string().trim();
export const examAnswerSchema = z.object({
  bands: z.object({ fluency: band, lexical: band, grammar: band, pronunciation: band }),
  comment: text.min(1),
  better_answer: text.min(1),
  mispronounced: z.array(z.object({ word: text, ipa: text.optional().catch(undefined), tip: text.catch("") })).max(6).catch([]),
});
export type ExamAnswerResult = z.infer<typeof examAnswerSchema> & { overall: number };

export type ExamAnswerInput = { part: 1 | 2 | 3; question: string; transcript: string; durationMs: number; lang: "vi" | "en" };

export const gradeExamAnswer: JobHandler<ExamAnswerInput, z.infer<typeof examAnswerSchema>> = {
  kind: "examiner_answer",
  schema: examAnswerSchema,
  build: (input) => ({
    model: "light",
    system: `You are a kind, fair IELTS Speaking examiner. A Vietnamese learner answered one question in Part ${input.part}; you only have the transcript of the speech (ignore missing punctuation) and the speaking speed. Grade with half bands (0-9, step 0.5).
${SPEAKING_GUIDE}
Pronunciation can only be estimated from the transcript: be careful and mention that in its tip when unsure.
Return only JSON: {"bands": {"fluency", "lexical", "grammar", "pronunciation"}, "comment": ONE short sentence, the most useful thing to fix, "better_answer": the learner's own answer said better (about band +1, same ideas, same length, spoken style), "mispronounced": up to 5 words from the transcript Vietnamese learners often say wrongly [{"word": exact word from the transcript, "ipa": "/…/", "tip": a few words}] (empty when none)}.
${langNote(input.lang)}`,
    prompt: JSON.stringify({ part: input.part, question: input.question, transcript: input.transcript, words_per_minute: wordsPerMinute(input.transcript, input.durationMs) }),
  }),
};
registerHandler(gradeExamAnswer);

export function wordsPerMinute(transcript: string, durationMs: number): number | null {
  return durationMs > 0 ? Math.round(countWords(transcript) / (durationMs / 60_000)) : null;
}

/** Why an answer was not graded. The screen turns each code into a friendly sentence. */
export type ExamAnswerOutcome =
  | { status: "done"; result: ExamAnswerResult }
  | { status: "too_short" }
  | { status: "noai" | "failed" }
  | { status: "quota"; scope: "global" | "user" | "provider" };

export async function gradeExamAnswerNow(userId: string, input: ExamAnswerInput): Promise<ExamAnswerOutcome> {
  if (countWords(input.transcript) < SPEAKING_MIN_WORDS) return { status: "too_short" };
  const res = await askNow(gradeExamAnswer, input, userId, { timeoutMs: 30_000 });
  if (res.status === "done") return { status: "done", result: { ...res.result, overall: criteriaBand(EXAM_CRITERIA.map((c) => res.result.bands[c])) } };
  if (res.status === "unavailable") return { status: "noai" };
  if (res.status === "quota") {
    const scope = await quotaStatus(today(), userId);
    return { status: "quota", scope: scope === "ok" ? "provider" : scope };
  }
  return { status: "failed" };
}

// ---- the whole round ----

export const examSummaryInput = z.array(z.object({ part: z.coerce.number().int().min(1).max(3), question: text, result: examAnswerSchema })).min(1).max(30);

/** Band of each criterion = average over the answers (half-band rounded); weakest criterion + its comment is the focus. No AI call. */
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
    answers: answers.map((a) => ({ part: a.part, question: a.question, overall: criteriaBand(EXAM_CRITERIA.map((c) => a.result.bands[c])), comment: a.result.comment, betterAnswer: a.result.better_answer })),
    mispronounced: [...words.values()],
  };
}
