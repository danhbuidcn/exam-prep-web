import { enqueue } from "../../ai/jobs";
import { db } from "../../db/admin";
import { ConflictError, NotFoundError } from "../../errors";
import type { UserContext } from "../../user-context";
import { gradeSpeaking, PROMPT_VERSION, type GradeSpeakingInput } from "../ai-handlers";
import { check, userLang } from "../jobs-state";
import { speechMetrics } from "../metrics";
import { flattenQuestions, speakingTest } from "../prompts-repo";
import { getTranscriber } from "../speech";
import { countWords, SPEAKING_MIN_WORDS } from "../text";
import { AUDIO_BUCKET, AnswerRow, AnswerStatus, AttemptRow, MAX_AUDIO_BYTES, promptsOf, readAttempt } from "./repo";

export async function startSpeaking(ctx: UserContext, input: { testId: string; parts: number[] }): Promise<{ attemptId: string }> {
  const test = await speakingTest(input.testId);
  const parts = [...new Set(input.parts)].filter((p) => p >= 1 && p <= 3).sort();
  if (!parts.length) throw new ConflictError("Pick at least one part");
  const open = check<{ id: string; parts: number[] }[]>(
    await ctx.db.from("speaking_attempts").select("id, parts").eq("kind", "test").eq("test_ref", test.id).eq("status", "recording").order("created_at", { ascending: false }).limit(1),
  )[0];
  if (open && open.parts.join() === parts.join()) return { attemptId: open.id };
  const row = check<{ id: string }>(await ctx.db.from("speaking_attempts").insert({ user_id: ctx.userId, kind: "test", test_ref: test.id, parts }).select("id").single());
  return { attemptId: row.id };
}

export function publicAnswer(a: AnswerRow) {
  return { index: a.answer_index, part: a.part, status: a.status, durationMs: a.duration_ms, transcript: a.transcript, metrics: a.metrics, hasAudio: Boolean(a.audio_path) };
}

export async function speakingForTaking(ctx: UserContext, attemptId: string) {
  const { attempt, answers } = await readAttempt(ctx, attemptId);
  const prompts = await promptsOf(attempt);
  const questions = flattenQuestions(prompts, attempt.parts);
  const name = attempt.kind === "test" ? (await speakingTest(attempt.test_ref!)).name : attempt.topic ?? "Impromptu";
  return {
    attempt: { id: attempt.id, kind: attempt.kind, testId: attempt.test_ref, name, parts: attempt.parts, status: attempt.status },
    questions,
    toolkit: attempt.kind === "impromptu" ? prompts[0].toolkit : null,
    category: attempt.kind === "impromptu" ? prompts[0].category : null,
    answers: answers.map(publicAnswer),
  };
}

/** Speech to text + numbers for one stored answer. No transcriber → waiting_whisper (the answer stays saved). */
export async function transcribeAnswer(row: { part: number; answer_index: number; duration_ms: number | null; audio_path: string | null }, audio?: Uint8Array, mimeType = "audio/webm") {
  const transcriber = getTranscriber();
  if (!transcriber) return { status: "waiting_whisper" as const };
  let bytes = audio;
  if (!bytes && row.audio_path) {
    const { data, error } = await db().storage.from(AUDIO_BUCKET).download(row.audio_path);
    if (error || !data) return { status: "waiting_whisper" as const };
    bytes = new Uint8Array(await data.arrayBuffer());
  }
  try {
    const { text, words } = await transcriber.transcribe(bytes ?? new Uint8Array(), { mimeType, durationMs: row.duration_ms ?? 0, part: row.part, index: row.answer_index });
    const metrics = speechMetrics(words);
    const status: AnswerStatus = countWords(text) < SPEAKING_MIN_WORDS ? "too_short" : "transcribed";
    return { status, transcript: text, words, metrics };
  } catch {
    return { status: "waiting_whisper" as const };
  }
}

/**
 * One answer. `silent` (measured in the browser) → stored as silent, no speech to text.
 * Audio goes to the private bucket (server key, after the attempt is checked to be the user's).
 */
export async function saveAnswer(
  ctx: UserContext,
  attemptId: string,
  input: { index: number; durationMs: number; silent: boolean; audio: Uint8Array | null; mimeType: string },
) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "recording") throw new ConflictError("Attempt already finished");
  const q = flattenQuestions(await promptsOf(attempt), attempt.parts).find((x) => x.index === input.index);
  if (!q) throw new NotFoundError("Question not found");
  if (input.audio && input.audio.byteLength > MAX_AUDIO_BYTES) throw new ConflictError("Audio too large");
  let audioPath: string | null = null;
  if (input.audio && input.audio.byteLength && !input.silent) {
    audioPath = `${ctx.userId}/${attemptId}/${input.index}.webm`;
    const { error } = await db().storage.from(AUDIO_BUCKET).upload(audioPath, input.audio, { contentType: input.mimeType || "audio/webm", upsert: true });
    if (error) throw new Error(`upload: ${error.message}`);
  }
  const base = { user_id: ctx.userId, attempt_id: attemptId, prompt_ref: q.promptRef, part: q.part, answer_index: q.index, question: q.text, audio_path: audioPath, duration_ms: input.durationMs };
  const processed = input.silent
    ? { status: "silent" as const }
    : await transcribeAnswer({ part: q.part, answer_index: q.index, duration_ms: input.durationMs, audio_path: audioPath }, input.audio ?? undefined, input.mimeType);
  const row = { ...base, transcript: null, words: null, metrics: null, ...processed };
  check(await ctx.db.from("speaking_submissions").upsert(row as never, { onConflict: "attempt_id,answer_index" }));
  return { index: q.index, status: row.status, transcript: row.transcript, metrics: row.metrics };
}

export async function skipAnswer(ctx: UserContext, attemptId: string, index: number) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "recording") throw new ConflictError("Attempt already finished");
  const q = flattenQuestions(await promptsOf(attempt), attempt.parts).find((x) => x.index === index);
  if (!q) throw new NotFoundError("Question not found");
  check(await ctx.db.from("speaking_submissions").upsert({ user_id: ctx.userId, attempt_id: attemptId, prompt_ref: q.promptRef, part: q.part, answer_index: index, question: q.text, status: "skipped" } as never, { onConflict: "attempt_id,answer_index" }));
  return { index, status: "skipped" as const };
}

/** Grades the whole sitting once every answer is processed; answers still waiting for speech to text hold it back. */
export async function enqueueIfReady(ctx: UserContext, attempt: AttemptRow, answers: AnswerRow[]): Promise<string | null> {
  if (attempt.ai_job_id) return attempt.ai_job_id;
  if (answers.some((a) => a.status === "waiting_whisper" || a.status === "recorded")) return null;
  const graded = answers.filter((a) => a.status === "transcribed");
  if (!graded.length) return null;
  const input: GradeSpeakingInput = {
    promptVersion: PROMPT_VERSION,
    parts: attempt.parts,
    answers: graded.map((a) => ({
      index: a.answer_index, part: a.part, question: a.question ?? "", transcript: a.transcript ?? "",
      metrics: { wpm: a.metrics?.wpm ?? 0, pauses: a.metrics?.pauses ?? 0, fillers: Object.values(a.metrics?.fillers ?? {}).reduce((x, y) => x + y, 0), confidence: a.metrics?.confidence ?? null },
    })),
    lang: await userLang(ctx),
  };
  const { jobId } = await enqueue(gradeSpeaking.kind, input, ctx.userId);
  check(await ctx.db.from("speaking_attempts").update({ ai_job_id: jobId }).eq("id", attempt.id));
  return jobId;
}

/** Speech to text only (F6 "Nói lại cả câu"): nothing is stored. */
export async function transcribeOnce(audio: Uint8Array, mimeType: string, durationMs: number) {
  const transcriber = getTranscriber();
  if (!transcriber) return { status: "unavailable" as const };
  try {
    const { text } = await transcriber.transcribe(audio, { mimeType, durationMs, part: 1, index: 0 });
    return { status: "done" as const, text };
  } catch {
    return { status: "unavailable" as const };
  }
}
