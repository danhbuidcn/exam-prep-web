import { AppError } from "@exam-prep/shared";
import { runPending } from "../../../platform/ai/ai-jobs";
import { db } from "../../../platform/database/supabase-admin";
import { awardXpOnce, testXpRef } from "../../progress";
import type { UserContext } from "../../../platform/user-context";
import { gradeSpeaking, type SpeakingResult } from "../infrastructure/ai-handlers";
import { finalizeSpeaking, mistakeTypes } from "../domain/finalize";
import { grammarTopicFor } from "../domain/grammar-map";
import {
  check,
  countMistakes,
  failReason,
  insertFeedbackOnce,
  readJobs,
  requeueJob,
  userLang,
  waitingState,
  type GradeState,
} from "../jobs-state";
import { flattenQuestions, speakingTest, type FlatQuestion } from "../prompts-repo";
import { getTranscriber } from "../speech";
import { enqueueIfReady, transcribeAnswer } from "./answers";
import { AUDIO_BUCKET, AnswerRow, AttemptRow, promptsOf, readAttempt } from "./repo";

export async function finishSpeaking(ctx: UserContext, attemptId: string) {
  const { attempt, answers } = await readAttempt(ctx, attemptId);
  if (attempt.status === "submitted") return { attemptId, xp: 0 };
  const questions = flattenQuestions(await promptsOf(attempt), attempt.parts);
  const have = new Set(answers.map((a) => a.answer_index));
  const missing = questions.filter((q) => !have.has(q.index));
  if (missing.length) {
    check(
      await ctx.db.from("speaking_submissions").insert(
        missing.map((q) => ({
          user_id: ctx.userId,
          attempt_id: attemptId,
          prompt_ref: q.promptRef,
          part: q.part,
          answer_index: q.index,
          question: q.text,
          status: "skipped" as const,
        })),
      ),
    );
  }
  check(await ctx.db.from("speaking_attempts").update({ status: "submitted", submitted_at: new Date().toISOString() }).eq("id", attemptId));
  const fresh = await readAttempt(ctx, attemptId);
  await enqueueIfReady(ctx, fresh.attempt, fresh.answers);
  const ref = attempt.kind === "test" && attempt.test_ref ? testXpRef(attempt.test_ref, attempt.parts) : attemptId;
  const xp = (await awardXpOnce(ctx, "speaking_submit", ref)) ? 20 : 0;
  return { attemptId, xp };
}

export type SpeakingState = GradeState | "waiting_whisper" | "none" | "recording";

export async function materialize(ctx: UserContext, attempt: AttemptRow, answers: AnswerRow[]) {
  if (!attempt.ai_job_id) return;
  const job = (await readJobs([attempt.ai_job_id])).get(attempt.ai_job_id);
  if (!job || job.status !== "done") return;
  const graded = answers
    .filter((a) => a.status === "transcribed")
    .map((a) => ({ index: a.answer_index, part: a.part, transcript: a.transcript ?? "" }));
  let result;
  try {
    result = finalizeSpeaking(gradeSpeaking.schema.parse(job.result), graded);
  } catch {
    return;
  }
  const feedbackId = await insertFeedbackOnce({
    user_id: ctx.userId,
    skill: "speaking",
    kind: "grade_speaking",
    attempt_id: attempt.id,
    ai_job_id: job.id,
    overall: result.bands.overall,
    result,
    lang: await userLang(ctx),
  });
  if (feedbackId) await countMistakes(ctx.userId, "speaking", feedbackId, mistakeTypes(result.issues));
}

export async function speakingResult(ctx: UserContext, attemptId: string) {
  const { attempt, answers } = await readAttempt(ctx, attemptId);
  const questions = flattenQuestions(await promptsOf(attempt), attempt.parts);
  const fb = check<{ id: string; overall: number; result: SpeakingResult } | null>(
    await ctx.db.from("feedback").select("id, overall, result").eq("attempt_id", attemptId).maybeSingle(),
  );
  const job = attempt.ai_job_id ? (await readJobs([attempt.ai_job_id])).get(attempt.ai_job_id) : undefined;
  let state: SpeakingState;
  if (fb) state = "done";
  else if (attempt.status === "recording") state = "recording";
  else if (answers.some((a) => a.status === "waiting_whisper")) state = "waiting_whisper";
  else if (!answers.some((a) => a.status === "transcribed")) state = "none";
  else state = await waitingState(ctx, job);
  const name = attempt.kind === "test" ? (await speakingTest(attempt.test_ref!)).name : (attempt.topic ?? "Impromptu");
  return {
    attempt: {
      id: attempt.id,
      kind: attempt.kind,
      testId: attempt.test_ref,
      name,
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

export async function refreshSpeaking(ctx: UserContext, attemptId: string) {
  let { attempt, answers } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "submitted") return speakingResult(ctx, attemptId);
  const waiting = answers.filter((a) => a.status === "waiting_whisper");
  if (waiting.length && getTranscriber()) {
    for (const a of waiting) {
      const processed = await transcribeAnswer(a);
      if (processed.status !== "waiting_whisper")
        check(
          await ctx.db
            .from("speaking_submissions")
            .update(processed as never)
            .eq("id", a.id),
        );
    }
    ({ attempt, answers } = await readAttempt(ctx, attemptId));
  }
  const jobId = await enqueueIfReady(ctx, attempt, answers);
  if (jobId) {
    const hasFeedback = check<{ id: string }[]>(await ctx.db.from("feedback").select("id").eq("attempt_id", attemptId)).length > 0;
    if (!hasFeedback) {
      await runPending({ max: 3 });
      await materialize(ctx, { ...attempt, ai_job_id: jobId }, answers);
    }
  }
  return speakingResult(ctx, attemptId);
}

export async function regradeSpeaking(ctx: UserContext, attemptId: string) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (!attempt.ai_job_id) throw new AppError("nothing_to_regrade");
  await requeueJob(attempt.ai_job_id);
  return refreshSpeaking(ctx, attemptId);
}

export async function answerAudioUrl(ctx: UserContext, attemptId: string, index: number): Promise<string> {
  const row = check<{ audio_path: string | null } | null>(
    await ctx.db.from("speaking_submissions").select("audio_path").eq("attempt_id", attemptId).eq("answer_index", index).maybeSingle(),
  );
  if (!row?.audio_path) throw new AppError("audio_missing");
  const { data, error } = await db().storage.from(AUDIO_BUCKET).createSignedUrl(row.audio_path, 600);
  if (error || !data) throw new Error(error?.message ?? "sign failed");
  return data.signedUrl;
}
