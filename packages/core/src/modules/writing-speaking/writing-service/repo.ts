import { AppError } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { check } from "../jobs-state";
import { type WritingPrompt, type WritingTest } from "../prompts-repo";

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
export type SubmissionRow = {
  id: string;
  attempt_id: string;
  prompt_ref: string;
  task: 1 | 2;
  text: string;
  word_count: number;
  status: "draft" | "submitted" | "too_short" | "grading" | "graded" | "failed";
  saved_at: string | null;
  ai_job_id: string | null;
};

export const ATTEMPT_COLS = "id, test_ref, module, scope, tasks, status, time_spent_seconds, submitted_at, created_at";
export const SUB_COLS = "id, attempt_id, prompt_ref, task, text, word_count, status, saved_at, ai_job_id";

export function promptOf(test: WritingTest, task: number): WritingPrompt {
  return task === 1 ? test.task1 : test.task2;
}

export async function readAttempt(ctx: UserContext, id: string): Promise<{ attempt: AttemptRow; subs: SubmissionRow[] }> {
  const attempt = check<AttemptRow | null>(await ctx.db.from("writing_attempts").select(ATTEMPT_COLS).eq("id", id).maybeSingle());
  if (!attempt) throw new AppError("writing_attempt_not_found");
  const subs = check<SubmissionRow[]>(await ctx.db.from("writing_submissions").select(SUB_COLS).eq("attempt_id", id).order("task"));
  return { attempt, subs };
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
