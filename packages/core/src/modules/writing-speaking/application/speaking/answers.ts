import { AppError } from "@exam-prep/shared";
import { flattenQuestions } from "../../domain/prompts";
import { MAX_AUDIO_BYTES, publicAnswer } from "../../domain/speaking-attempt";
import { speakingTest } from "../prompts";
import { attemptName, promptsOf, readAttempt, type SpeakingPorts } from "./speaking-ports";
import { transcribeAnswer } from "./transcribe";

export async function startSpeaking(ports: SpeakingPorts, input: { testId: string; parts: number[] }): Promise<{ attemptId: string }> {
  const test = await speakingTest(ports.prompts, input.testId);
  const parts = [...new Set(input.parts)].filter((p) => p >= 1 && p <= 3).sort();
  if (!parts.length) throw new AppError("pick_at_least_one_part");
  const open = await ports.speaking.latestRecording(test.id);
  if (open && open.parts.join() === parts.join()) return { attemptId: open.id };
  return { attemptId: await ports.speaking.createAttempt(ports.userId, { kind: "test", test_ref: test.id, parts }) };
}

export async function speakingForTaking(ports: SpeakingPorts, attemptId: string) {
  const { attempt, answers } = await readAttempt(ports, attemptId);
  const prompts = await promptsOf(ports, attempt);
  const questions = flattenQuestions(prompts, attempt.parts);
  const name = await attemptName(ports, attempt);
  return {
    attempt: { id: attempt.id, kind: attempt.kind, testId: attempt.test_ref, name, parts: attempt.parts, status: attempt.status },
    questions,
    toolkit: attempt.kind === "impromptu" ? prompts[0].toolkit : null,
    category: attempt.kind === "impromptu" ? prompts[0].category : null,
    answers: answers.map(publicAnswer),
  };
}

async function questionOf(ports: SpeakingPorts, attemptId: string, index: number) {
  const { attempt } = await readAttempt(ports, attemptId);
  if (attempt.status !== "recording") throw new AppError("attempt_already_finished");
  const question = flattenQuestions(await promptsOf(ports, attempt), attempt.parts).find((x) => x.index === index);
  if (!question) throw new AppError("question_not_found");
  return question;
}

export async function saveAnswer(
  ports: SpeakingPorts,
  attemptId: string,
  input: { index: number; durationMs: number; silent: boolean; audio: Uint8Array | null; mimeType: string },
) {
  const q = await questionOf(ports, attemptId, input.index);
  if (input.audio && input.audio.byteLength > MAX_AUDIO_BYTES) throw new AppError("audio_too_large");
  let audioPath: string | null = null;
  if (input.audio && input.audio.byteLength && !input.silent) {
    audioPath = `${ports.userId}/${attemptId}/${input.index}.webm`;
    await ports.audio.upload(audioPath, input.audio, input.mimeType || "audio/webm");
  }
  const processed = input.silent
    ? { status: "silent" as const }
    : await transcribeAnswer(
        ports,
        { part: q.part, answer_index: q.index, duration_ms: input.durationMs, audio_path: audioPath },
        input.audio ?? undefined,
        input.mimeType,
      );
  const row = {
    attempt_id: attemptId,
    prompt_ref: q.promptRef,
    part: q.part,
    answer_index: q.index,
    question: q.text,
    audio_path: audioPath,
    duration_ms: input.durationMs,
    transcript: null,
    words: null,
    metrics: null,
    ...processed,
  };
  await ports.speaking.upsertAnswer(ports.userId, row);
  return { index: q.index, status: row.status, transcript: row.transcript, metrics: row.metrics };
}

export async function skipAnswer(ports: SpeakingPorts, attemptId: string, index: number) {
  const q = await questionOf(ports, attemptId, index);
  await ports.speaking.upsertAnswer(ports.userId, {
    attempt_id: attemptId,
    prompt_ref: q.promptRef,
    part: q.part,
    answer_index: index,
    question: q.text,
    status: "skipped",
  });
  return { index, status: "skipped" as const };
}
