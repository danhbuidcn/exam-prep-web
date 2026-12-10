import type { WritingPrompt, WritingTest } from "./prompts";
import type { WritingResult } from "./feedback-schema";

export type AttemptRow = {
  id: string;
  test_ref: string;
  module: string;
  scope: "full" | "task";
  tasks: number[];
  status: "draft" | "submitted";
  time_spent_seconds: number | null;
  submitted_at: string | null;
  created_at: string;
};

export type SubmissionStatus = "draft" | "submitted" | "too_short" | "grading" | "graded" | "failed";

export type SubmissionRow = {
  id: string;
  attempt_id: string;
  prompt_ref: string;
  task: 1 | 2;
  text: string;
  word_count: number;
  status: SubmissionStatus;
  saved_at: string | null;
  ai_job_id: string | null;
};

export type AttemptSummary = Pick<AttemptRow, "id" | "test_ref" | "status" | "tasks">;
export type WritingFeedbackRow = { id: string; writing_submission_id: string; overall: number; result: WritingResult };

export type WritingStore = {
  findAttempt(id: string): Promise<AttemptRow | null>;
  submissions(attemptId: string): Promise<SubmissionRow[]>;
  attemptSummaries(): Promise<AttemptSummary[]>;
  latestDraft(testRef: string): Promise<Pick<AttemptRow, "id" | "tasks"> | null>;
  createAttempt(userId: string, row: Pick<AttemptRow, "test_ref" | "module" | "scope" | "tasks">): Promise<string>;
  createSubmissions(userId: string, attemptId: string, rows: Pick<SubmissionRow, "prompt_ref" | "task">[]): Promise<void>;
  updateAttempt(id: string, patch: Partial<AttemptRow>): Promise<void>;
  updateSubmission(id: string, patch: Partial<SubmissionRow> & { submitted_at?: string }): Promise<void>;
  updateTask(attemptId: string, task: number, patch: Partial<SubmissionRow>): Promise<void>;
  removeAttempt(id: string): Promise<void>;
  feedbackOf(submissionIds: string[]): Promise<WritingFeedbackRow[]>;
};

export function promptOf(test: WritingTest, task: number): WritingPrompt {
  return task === 1 ? test.task1 : test.task2;
}

export function publicPrompt(p: WritingPrompt) {
  return {
    id: p.id,
    task: p.task,
    variant: p.variant,
    type: p.type,
    tone: p.letter_tone,
    topic: p.topic,
    text: p.prompt_text,
    chart: p.chart,
    imagePath: p.image_path,
    imageAlt: p.image_alt,
    minWords: p.min_words,
    minutes: p.minutes,
  };
}
