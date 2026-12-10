import { PROMPT_VERSION, SPEAKING_JOB, type GradeSpeakingInput } from "../../domain/feedback-schema";
import { speechMetrics } from "../../domain/metrics";
import type { AnswerRow, AnswerStatus, SpeakingAttemptRow } from "../../domain/speaking-attempt";
import { countWords, SPEAKING_MIN_WORDS } from "../../domain/text";
import type { Transcriber } from "../../domain/transcriber";
import type { SpeakingPorts } from "./speaking-ports";

export async function transcribeAnswer(
  ports: SpeakingPorts,
  row: { part: number; answer_index: number; duration_ms: number | null; audio_path: string | null },
  audio?: Uint8Array,
  mimeType = "audio/webm",
) {
  const transcriber = ports.transcriber();
  if (!transcriber) return { status: "waiting_whisper" as const };
  let bytes = audio;
  if (!bytes && row.audio_path) {
    const stored = await ports.audio.download(row.audio_path);
    if (!stored) return { status: "waiting_whisper" as const };
    bytes = stored;
  }
  try {
    const { text, words } = await transcriber.transcribe(bytes ?? new Uint8Array(), {
      mimeType,
      durationMs: row.duration_ms ?? 0,
      part: row.part,
      index: row.answer_index,
    });
    const metrics = speechMetrics(words);
    const status: AnswerStatus = countWords(text) < SPEAKING_MIN_WORDS ? "too_short" : "transcribed";
    return { status, transcript: text, words, metrics };
  } catch {
    return { status: "waiting_whisper" as const };
  }
}

export async function transcribeOnce(transcriber: Transcriber | null, audio: Uint8Array, mimeType: string, durationMs: number) {
  if (!transcriber) return { status: "unavailable" as const };
  try {
    const { text } = await transcriber.transcribe(audio, { mimeType, durationMs, part: 1, index: 0 });
    return { status: "done" as const, text };
  } catch {
    return { status: "unavailable" as const };
  }
}

export async function enqueueIfReady(ports: SpeakingPorts, attempt: SpeakingAttemptRow, answers: AnswerRow[]): Promise<string | null> {
  if (attempt.ai_job_id) return attempt.ai_job_id;
  if (answers.some((a) => a.status === "waiting_whisper" || a.status === "recorded")) return null;
  const graded = answers.filter((a) => a.status === "transcribed");
  if (!graded.length) return null;
  const input: GradeSpeakingInput = {
    promptVersion: PROMPT_VERSION,
    parts: attempt.parts,
    answers: graded.map((a) => ({
      index: a.answer_index,
      part: a.part,
      question: a.question ?? "",
      transcript: a.transcript ?? "",
      metrics: {
        wpm: a.metrics?.wpm ?? 0,
        pauses: a.metrics?.pauses ?? 0,
        fillers: Object.values(a.metrics?.fillers ?? {}).reduce((x, y) => x + y, 0),
        confidence: a.metrics?.confidence ?? null,
      },
    })),
    lang: await ports.jobs.lang(ports.userId),
  };
  const jobId = await ports.jobs.enqueue(SPEAKING_JOB, input, ports.userId);
  await ports.speaking.updateAttempt(attempt.id, { ai_job_id: jobId });
  return jobId;
}
