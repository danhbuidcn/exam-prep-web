import type { JobInfo } from "./grading-jobs";

export type GradingJobs = {
  enqueue(kind: string, input: unknown, userId: string): Promise<string>;
  runPending(max: number): Promise<void>;
  read(ids: string[]): Promise<Map<string, JobInfo>>;
  requeue(jobId: string): Promise<void>;
  aiAvailable(userId: string): Promise<boolean>;
  quotaOk(userId: string): Promise<boolean>;
  lang(userId: string): Promise<"vi" | "en">;
};

export type MistakeSeen = { type: string; criterion: string; quote: string; fix: string };

export type FeedbackRecord = {
  user_id: string;
  skill: "writing" | "speaking";
  kind: string;
  writing_submission_id?: string;
  attempt_id?: string;
  ai_job_id: string;
  overall: number;
  result: unknown;
  lang: string;
};

export type FeedbackLedger = {
  countMistakes(userId: string, skill: "writing" | "speaking", feedbackId: string, seen: MistakeSeen[]): Promise<void>;
  insertOnce(record: FeedbackRecord): Promise<string | null>;
};

export type ShortWritingRow = {
  id: string;
  mode: "sentence" | "paragraph";
  unit: number;
  variant: number;
  text: string;
  word_count: number;
  status: "draft" | "grading" | "graded" | "failed";
  saved_at: string | null;
  submitted_at: string | null;
  ai_job_id: string | null;
  score: number | null;
  result: unknown;
};

export type ShortWritingStore = {
  find(id: string): Promise<ShortWritingRow | null>;
  ofUnit(unit: number): Promise<Pick<ShortWritingRow, "id" | "status">[]>;
  remove(id: string): Promise<void>;
  create(userId: string, row: Pick<ShortWritingRow, "unit" | "mode" | "variant">): Promise<ShortWritingRow>;
  update(id: string, patch: Partial<ShortWritingRow>): Promise<void>;
  finishGrading(id: string, patch: Partial<ShortWritingRow>): Promise<void>;
};
