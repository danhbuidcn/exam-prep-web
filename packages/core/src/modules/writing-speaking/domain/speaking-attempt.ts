import type { SpeakingResult } from "./feedback-schema";
import type { SpeechMetrics, TimedWord } from "./metrics";

export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export type SpeakingAttemptRow = {
  id: string;
  kind: "test" | "impromptu";
  test_ref: string | null;
  prompt_ref: string | null;
  topic: string | null;
  parts: number[];
  status: "recording" | "submitted" | "abandoned";
  submitted_at: string | null;
  ai_job_id: string | null;
  created_at: string;
};

export type AnswerStatus = "recorded" | "silent" | "waiting_whisper" | "too_short" | "transcribed" | "skipped";

export type AnswerRow = {
  id: string;
  part: number;
  answer_index: number;
  question: string | null;
  audio_path: string | null;
  duration_ms: number | null;
  status: AnswerStatus;
  transcript: string | null;
  words: TimedWord[] | null;
  metrics: SpeechMetrics | null;
};

export type AnswerWrite = {
  attempt_id: string;
  prompt_ref: string;
  part: number;
  answer_index: number;
  question: string;
  status: AnswerStatus;
  audio_path?: string | null;
  duration_ms?: number;
  transcript?: string | null;
  words?: TimedWord[] | null;
  metrics?: SpeechMetrics | null;
};

export type TestAttemptSummary = Pick<SpeakingAttemptRow, "id" | "test_ref" | "status" | "parts">;
export type ImpromptuHistoryRow = SpeakingAttemptRow & { feedback: { overall: number }[] };
export type SpeakingFeedbackRow = { id: string; overall: number; result: SpeakingResult };

export type SpeakingStore = {
  findAttempt(id: string): Promise<SpeakingAttemptRow | null>;
  answers(attemptId: string): Promise<AnswerRow[]>;
  testAttempts(): Promise<TestAttemptSummary[]>;
  answeredAttemptIds(attemptIds: string[]): Promise<string[]>;
  latestRecording(testRef: string): Promise<Pick<SpeakingAttemptRow, "id" | "parts"> | null>;
  createAttempt(
    userId: string,
    row: Pick<SpeakingAttemptRow, "kind" | "parts"> & Partial<Pick<SpeakingAttemptRow, "test_ref" | "prompt_ref" | "topic">>,
  ): Promise<string>;
  recentImpromptuPrompts(limit: number): Promise<(string | null)[]>;
  impromptuHistory(limit: number): Promise<ImpromptuHistoryRow[]>;
  upsertAnswer(userId: string, row: AnswerWrite): Promise<void>;
  insertAnswers(userId: string, rows: AnswerWrite[]): Promise<void>;
  updateAttempt(id: string, patch: Partial<SpeakingAttemptRow>): Promise<void>;
  updateAnswer(id: string, patch: Partial<AnswerRow>): Promise<void>;
  feedbackOf(attemptId: string): Promise<SpeakingFeedbackRow | null>;
  audioPathOf(attemptId: string, index: number): Promise<string | null>;
};

export type AudioStorage = {
  upload(path: string, audio: Uint8Array, contentType: string): Promise<void>;
  download(path: string): Promise<Uint8Array | null>;
  signedUrl(path: string, seconds: number): Promise<string>;
};

export function publicAnswer(a: AnswerRow) {
  return {
    index: a.answer_index,
    part: a.part,
    status: a.status,
    durationMs: a.duration_ms,
    transcript: a.transcript,
    metrics: a.metrics,
    hasAudio: Boolean(a.audio_path),
  };
}
