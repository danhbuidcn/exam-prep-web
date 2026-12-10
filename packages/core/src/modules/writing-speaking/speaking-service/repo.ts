import { AppError } from "@exam-prep/shared";
import type { UserContext } from "../../../platform/user-context";
import { check } from "../jobs-state";
import { type SpeechMetrics, type TimedWord } from "../domain/metrics";
import { promptCatalog, speakingTest, testPrompts, type SpeakingPrompt } from "../prompts-repo";

export const AUDIO_BUCKET = "speaking-audio";
export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export type AttemptRow = {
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

export const ATTEMPT_COLS = "id, kind, test_ref, prompt_ref, topic, parts, status, submitted_at, ai_job_id, created_at";
export const ANSWER_COLS = "id, part, answer_index, question, audio_path, duration_ms, status, transcript, words, metrics";

export async function readAttempt(ctx: UserContext, id: string): Promise<{ attempt: AttemptRow; answers: AnswerRow[] }> {
  const attempt = check<AttemptRow | null>(await ctx.db.from("speaking_attempts").select(ATTEMPT_COLS).eq("id", id).maybeSingle());
  if (!attempt) throw new AppError("speaking_attempt_not_found");
  const answers = check<AnswerRow[]>(
    await ctx.db.from("speaking_submissions").select(ANSWER_COLS).eq("attempt_id", id).order("answer_index"),
  );
  return { attempt, answers };
}

export async function promptsOf(attempt: AttemptRow): Promise<SpeakingPrompt[]> {
  if (attempt.kind === "test") return testPrompts(await speakingTest(attempt.test_ref!));
  const { speaking } = await promptCatalog();
  const p = speaking.find((x) => x.id === attempt.prompt_ref);
  if (!p) throw new AppError("prompt_not_found");
  return [p];
}
