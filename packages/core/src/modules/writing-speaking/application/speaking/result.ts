import { AppError } from "@exam-prep/shared";
import { testXpRef } from "../../../progress";
import { SPEAKING_JOB, speakingResultSchema } from "../../domain/feedback-schema";
import { finalizeSpeaking, mistakeTypes } from "../../domain/finalize";
import { grammarTopicFor } from "../../domain/grammar-map";
import { failReason, type GradeState } from "../../domain/grading-jobs";
import { flattenQuestions, type FlatQuestion } from "../../domain/prompts";
import type { AnswerRow, SpeakingAttemptRow } from "../../domain/speaking-attempt";
import { waitingState } from "../grading";
import { attemptName, promptsOf, readAttempt, type SpeakingPorts } from "./speaking-ports";
import { enqueueIfReady, transcribeAnswer } from "./transcribe";

const AUDIO_URL_SECONDS = 600;

export async function finishSpeaking(ports: SpeakingPorts, attemptId: string) {
  const { attempt, answers } = await readAttempt(ports, attemptId);
  if (attempt.status === "submitted") return { attemptId, xp: 0 };
  const questions = flattenQuestions(await promptsOf(ports, attempt), attempt.parts);
  const have = new Set(answers.map((a) => a.answer_index));
  const missing = questions.filter((q) => !have.has(q.index));
  if (missing.length)
    await ports.speaking.insertAnswers(
      ports.userId,
      missing.map((q) => ({
        attempt_id: attemptId,
        prompt_ref: q.promptRef,
        part: q.part,
        answer_index: q.index,
        question: q.text,
        status: "skipped" as const,
      })),
    );
  await ports.speaking.updateAttempt(attemptId, { status: "submitted", submitted_at: ports.now().toISOString() });
  const fresh = await readAttempt(ports, attemptId);
  await enqueueIfReady(ports, fresh.attempt, fresh.answers);
  const ref = attempt.kind === "test" && attempt.test_ref ? testXpRef(attempt.test_ref, attempt.parts) : attemptId;
  const xp = (await ports.xp.awardSubmitOnce(ref)) ? 20 : 0;
  return { attemptId, xp };
}

export type SpeakingState = GradeState | "waiting_whisper" | "none" | "recording";

async function materialize(ports: SpeakingPorts, attempt: SpeakingAttemptRow, answers: AnswerRow[]) {
  if (!attempt.ai_job_id) return;
  const job = (await ports.jobs.read([attempt.ai_job_id])).get(attempt.ai_job_id);
  if (!job || job.status !== "done") return;
  const graded = answers
    .filter((a) => a.status === "transcribed")
    .map((a) => ({ index: a.answer_index, part: a.part, transcript: a.transcript ?? "" }));
  let result;
  try {
    result = finalizeSpeaking(speakingResultSchema.parse(job.result), graded);
  } catch {
    return;
  }
  const feedbackId = await ports.feedback.insertOnce({
    user_id: ports.userId,
    skill: "speaking",
    kind: SPEAKING_JOB,
    attempt_id: attempt.id,
    ai_job_id: job.id,
    overall: result.bands.overall,
    result,
    lang: await ports.jobs.lang(ports.userId),
  });
  if (feedbackId) await ports.feedback.countMistakes(ports.userId, "speaking", feedbackId, mistakeTypes(result.issues));
}

export async function speakingResult(ports: SpeakingPorts, attemptId: string) {
  const { attempt, answers } = await readAttempt(ports, attemptId);
  const questions = flattenQuestions(await promptsOf(ports, attempt), attempt.parts);
  const fb = await ports.speaking.feedbackOf(attemptId);
  const job = attempt.ai_job_id ? (await ports.jobs.read([attempt.ai_job_id])).get(attempt.ai_job_id) : undefined;
  let state: SpeakingState;
  if (fb) state = "done";
  else if (attempt.status === "recording") state = "recording";
  else if (answers.some((a) => a.status === "waiting_whisper")) state = "waiting_whisper";
  else if (!answers.some((a) => a.status === "transcribed")) state = "none";
  else state = await waitingState(ports.jobs, ports.userId, job);
  return {
    attempt: {
      id: attempt.id,
      kind: attempt.kind,
      testId: attempt.test_ref,
      name: await attemptName(ports, attempt),
      parts: attempt.parts,
      status: attempt.status,
      submittedAt: attempt.submitted_at,
    },
    state,
    failReason: state === "failed" ? failReason(job?.last_error ?? null) : null,
    answers: questions.map((q: FlatQuestion) => {
      const a = answers.find((x) => x.answer_index === q.index);
      return {
        index: q.index,
        part: q.part,
        question: q.text,
        cue: q.cue,
        status: a?.status ?? "skipped",
        transcript: a?.transcript ?? null,
        words: a?.words ?? null,
        metrics: a?.metrics ?? null,
        durationMs: a?.duration_ms ?? null,
        hasAudio: Boolean(a?.audio_path),
      };
    }),
    feedback: fb
      ? {
          id: fb.id,
          overall: Number(fb.overall),
          result: { ...fb.result, issues: fb.result.issues.map((i) => ({ ...i, grammarTopic: grammarTopicFor(i.type) })) },
        }
      : null,
  };
}

export async function refreshSpeaking(ports: SpeakingPorts, attemptId: string) {
  let { attempt, answers } = await readAttempt(ports, attemptId);
  if (attempt.status !== "submitted") return speakingResult(ports, attemptId);
  const waiting = answers.filter((a) => a.status === "waiting_whisper");
  if (waiting.length && ports.transcriber()) {
    for (const a of waiting) {
      const processed = await transcribeAnswer(ports, a);
      if (processed.status !== "waiting_whisper") await ports.speaking.updateAnswer(a.id, processed);
    }
    ({ attempt, answers } = await readAttempt(ports, attemptId));
  }
  const jobId = await enqueueIfReady(ports, attempt, answers);
  if (jobId && !(await ports.speaking.feedbackOf(attemptId))) {
    await ports.jobs.runPending(3);
    await materialize(ports, { ...attempt, ai_job_id: jobId }, answers);
  }
  return speakingResult(ports, attemptId);
}

export async function regradeSpeaking(ports: SpeakingPorts, attemptId: string) {
  const { attempt } = await readAttempt(ports, attemptId);
  if (!attempt.ai_job_id) throw new AppError("nothing_to_regrade");
  await ports.jobs.requeue(attempt.ai_job_id);
  return refreshSpeaking(ports, attemptId);
}

export async function answerAudioUrl(ports: SpeakingPorts, attemptId: string, index: number): Promise<string> {
  const path = await ports.speaking.audioPathOf(attemptId, index);
  if (!path) throw new AppError("audio_missing");
  return ports.audio.signedUrl(path, AUDIO_URL_SECONDS);
}
