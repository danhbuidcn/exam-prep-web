import type { AiOutcome } from "../domain/feedback-history";
import {
  EXAM_CRITERIA,
  planExam,
  type ExamAnswerDraft,
  type ExamAnswerInput,
  type ExamAnswerOutcome,
  type ExamMode,
  type ExamPlan,
} from "../domain/examiner";
import { today } from "../domain/grading-jobs";
import type { PromptCatalog } from "../domain/prompts";
import { countWords, criteriaBand, SPEAKING_MIN_WORDS } from "../domain/text";
import { speakingTests } from "./prompts";

const DAY_MS = 86_400_000;

export type ExaminerAi = {
  gradeAnswer(input: ExamAnswerInput, userId: string): Promise<AiOutcome<ExamAnswerDraft>>;
  quotaScope(userId: string): Promise<"ok" | "global" | "user">;
};

export async function startSpeakingExam(
  prompts: PromptCatalog,
  input: { mode: ExamMode; testId?: string; day?: string },
): Promise<ExamPlan> {
  const tests = await speakingTests(prompts);
  if (!tests.length) throw new Error("No speaking tests");
  const chosen = input.testId ? tests.find((t) => t.id === input.testId) : undefined;
  const day = input.day ?? today();
  const dayNumber = Math.floor(Date.parse(day) / DAY_MS);
  return planExam(chosen ?? tests[((dayNumber % tests.length) + tests.length) % tests.length], input.mode);
}

export async function gradeExamAnswerNow(ai: ExaminerAi, userId: string, input: ExamAnswerInput): Promise<ExamAnswerOutcome> {
  if (countWords(input.transcript) < SPEAKING_MIN_WORDS) return { status: "too_short" };
  const res = await ai.gradeAnswer(input, userId);
  if (res.status === "done")
    return { status: "done", result: { ...res.result, overall: criteriaBand(EXAM_CRITERIA.map((c) => res.result.bands[c])) } };
  if (res.status === "unavailable") return { status: "noai" };
  if (res.status === "quota") {
    const scope = await ai.quotaScope(userId);
    return { status: "quota", scope: scope === "ok" ? "provider" : scope };
  }
  return { status: "failed" };
}
