import type { RewriteInput, RewriteResult } from "./feedback-schema";
import type { FeedbackRow, RewriteAttemptRow } from "./rewrite-cards";

export type WritingHistoryRow = {
  id: string;
  test_ref: string;
  scope: "full" | "task";
  tasks: number[];
  submitted_at: string;
  writing_submissions: { id: string; task: number; status: string; ai_job_id: string | null; feedback: { overall: number }[] }[];
};

export type SpeakingHistoryRow = {
  id: string;
  kind: string;
  topic: string | null;
  parts: number[];
  submitted_at: string;
  ai_job_id: string | null;
  test_ref: string | null;
  feedback: { overall: number }[];
  speaking_submissions: { status: string }[];
};

export type MistakeRow = {
  id: string;
  skill: "writing" | "speaking";
  criterion: string;
  type: string;
  count: number;
  last_seen_at: string;
  last_quote: string | null;
  last_fix: string | null;
};

export type RewriteAttemptWrite = {
  feedback_id: string;
  card_key: string;
  input_mode: "typed" | "spoken";
  total: number;
  text?: string;
  fixed_count?: number;
  xp_awarded?: boolean;
  revealed?: boolean;
};

export type FeedbackStore = {
  find(id: string): Promise<FeedbackRow | null>;
  earlier(skill: FeedbackRow["skill"], before: string, limit: number): Promise<FeedbackRow[]>;
  rewriteHistory(feedbackIds: string[]): Promise<RewriteAttemptRow[]>;
  addRewriteAttempt(userId: string, row: RewriteAttemptWrite): Promise<void>;
  writingHistory(limit: number): Promise<WritingHistoryRow[]>;
  speakingHistory(limit: number): Promise<SpeakingHistoryRow[]>;
  mistakes(): Promise<MistakeRow[]>;
};

export type AiOutcome<T> = { status: "done"; result: T } | { status: "unavailable" | "quota" | "timeout" | "failed" };
export type SentenceCheck = { usesWord: boolean; grammarOk: boolean; noteVi: string };

export type RewriteAi = {
  checkRewrite(input: RewriteInput, userId: string): Promise<AiOutcome<RewriteResult>>;
  checkSentence(input: { word: string; sentence: string }, userId: string): Promise<AiOutcome<SentenceCheck>>;
};
