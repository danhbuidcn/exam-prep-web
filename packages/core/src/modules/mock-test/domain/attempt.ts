import type { AttemptAnswers } from "@exam-prep/shared";
import type { BandWord, Cefr, Skill } from "./scoring/bands";
import type { PartResult, QuestionResult } from "./scoring/grade-test";
import type { TestRow } from "./test-content";

export type AttemptMode = "practice" | "drill" | "exam";

export type AttemptRow = {
  id: string;
  test_ref: string | null;
  content_version: number | null;
  mode: string;
  skill: string | null;
  parts: number[];
  feedback_mode: string | null;
  status: string;
  answers: AttemptAnswers;
  started_at: string;
  deadline_at: string | null;
  submitted_at: string | null;
  elapsed_seconds: number | null;
  raw_score: number | null;
  max_score: number | null;
  band: number | null;
  band_is_floor: boolean;
  band_pending: boolean;
  parent_id: string | null;
};

export type NewAttempt = {
  program: string;
  test_ref: string;
  content_version: number;
  mode: string;
  skill: string;
  parts: number[];
  feedback_mode: string | null;
  started_at: string;
  deadline_at: string | null;
  parent_id?: string;
};

export type SubmittedAttempt = {
  answers: AttemptAnswers;
  submitted_at: string;
  elapsed_seconds: number;
  raw_score: number;
  max_score: number;
  band: number | null;
  band_is_floor: boolean;
  band_pending: boolean;
};

export type SubmitResult = {
  attemptId: string;
  rawScore: number;
  maxScore: number;
  parts: PartResult[];
  band: number | null;
  bandIsFloor: boolean;
  bandPending: boolean;
  cefr: Cefr | null;
  description: BandWord | null;
  xp: number;
};

export type ResultDetail = { attempt: AttemptRow; test: TestRow; questions: QuestionResult[]; parts: PartResult[] };

export type TestProgress = {
  openAttempt: { id: string; mode: string; answered: number; parts: number[] } | null;
  practicedParts: number[];
  submittedCount: number;
};

export type ProgressRow = Pick<AttemptRow, "id" | "test_ref" | "mode" | "status" | "parts" | "answers">;

export type HistoryItem = Pick<
  AttemptRow,
  | "id"
  | "test_ref"
  | "mode"
  | "skill"
  | "parts"
  | "submitted_at"
  | "elapsed_seconds"
  | "raw_score"
  | "max_score"
  | "band"
  | "band_is_floor"
  | "band_pending"
> & { title: string | null };

export const LIMIT_MINUTES: Record<Skill, number> = { listening: 32, reading: 60 };
export const PEEK_WINDOW_MS = 24 * 60 * 60 * 1000;
export const FULL_TEST_QUESTIONS = 40;

export const deadlineFrom = (start: Date, minutes: number) => new Date(start.getTime() + minutes * 60000).toISOString();

const answeredCount = (answers: AttemptAnswers | null) =>
  Object.values(answers ?? {}).filter((answer) => (Array.isArray(answer.value) ? answer.value.length : (answer.value ?? "").trim())).length;

export function testProgressOf(testIds: string[], rows: ProgressRow[]): Record<string, TestProgress> {
  const progress: Record<string, TestProgress> = Object.fromEntries(
    testIds.map((id) => [id, { openAttempt: null, practicedParts: [], submittedCount: 0 }]),
  );
  for (const row of rows) {
    const entry = progress[row.test_ref!];
    if (!entry) continue;
    if (row.status === "in_progress") {
      entry.openAttempt = { id: row.id, mode: row.mode, answered: answeredCount(row.answers), parts: row.parts };
      continue;
    }
    entry.submittedCount += 1;
    for (const part of row.parts) if (!entry.practicedParts.includes(part)) entry.practicedParts.push(part);
  }
  return progress;
}
