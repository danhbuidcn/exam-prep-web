import { quotaStatus } from "../../../platform/ai/ai-budget";
import { askNow } from "../../../platform/ai/ai-jobs";
import * as examiner from "../application/examiner";
import { speakingTests as testsOf } from "../application/prompts";
import type { ExamAnswerInput, ExamMode } from "../domain/examiner";
import { today } from "../domain/grading-jobs";
import { gradeExamAnswer } from "../infrastructure/ai-examiner";
import { supabasePromptCatalog } from "../infrastructure/supabase-prompt-catalog";

const EXAM_TIMEOUT_MS = 30_000;

const examinerAi: examiner.ExaminerAi = {
  gradeAnswer: (input, userId) => askNow(gradeExamAnswer, input, userId, { timeoutMs: EXAM_TIMEOUT_MS }),
  quotaScope: (userId) => quotaStatus(today(), userId),
};

export const speakingTests = () => testsOf(supabasePromptCatalog);
export const startSpeakingExam = (input: { mode: ExamMode; testId?: string; day?: string }) =>
  examiner.startSpeakingExam(supabasePromptCatalog, input);
export const gradeExamAnswerNow = (userId: string, input: ExamAnswerInput) => examiner.gradeExamAnswerNow(examinerAi, userId, input);
