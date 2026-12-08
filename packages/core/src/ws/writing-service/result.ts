import { runPending } from "../../ai/jobs";
import { ConflictError } from "../../errors";
import type { UserContext } from "../../user-context";
import { gradeWriting, type WritingResult } from "../ai-handlers";
import { finalizeWriting, mistakeTypes } from "../finalize";
import { grammarTopicFor } from "../grammar-map";
import { check, countMistakes, failReason, insertFeedbackOnce, readJobs, requeueJob, userLang, waitingState, type GradeState } from "../jobs-state";
import { writingTest } from "../prompts-repo";
import { countWords, splitSentences, writingTestBand } from "../text";
import { promptOf, publicPrompt, readAttempt } from "./repo";

export type IssueView = WritingResult["issues"][number] & { grammarTopic: string | null };
export type WritingTaskView = {
  task: 1 | 2;
  submissionId: string;
  prompt: ReturnType<typeof publicPrompt>;
  text: string;
  sentences: string[];
  wordCount: number;
  state: GradeState | "too_short" | "empty";
  failReason: string | null;
  feedback: { id: string; overall: number; result: Omit<WritingResult, "issues"> & { issues: IssueView[] } } | null;
};

/** Writes feedback for every finished job of the sitting (idempotent) and marks failed ones. */
export async function materialize(ctx: UserContext, attemptId: string): Promise<void> {
  const { subs } = await readAttempt(ctx, attemptId);
  const waiting = subs.filter((s) => s.status === "grading" && s.ai_job_id);
  if (!waiting.length) return;
  const jobs = await readJobs(waiting.map((s) => s.ai_job_id!));
  const lang = await userLang(ctx);
  for (const sub of waiting) {
    const job = jobs.get(sub.ai_job_id!);
    if (!job) continue;
    if (job.status === "failed") {
      check(await ctx.db.from("writing_submissions").update({ status: "failed" }).eq("id", sub.id));
      continue;
    }
    if (job.status !== "done") continue;
    let result;
    try {
      result = finalizeWriting(gradeWriting.schema.parse(job.result), { text: sub.text, sentences: splitSentences(sub.text), wordCount: countWords(sub.text) });
    } catch {
      check(await ctx.db.from("writing_submissions").update({ status: "failed" }).eq("id", sub.id));
      continue;
    }
    const feedbackId = await insertFeedbackOnce({
      user_id: ctx.userId, skill: "writing", kind: "grade_writing", writing_submission_id: sub.id, ai_job_id: job.id, overall: result.bands.overall, result, lang,
    });
    if (feedbackId) await countMistakes(ctx.userId, "writing", feedbackId, mistakeTypes(result.issues));
    check(await ctx.db.from("writing_submissions").update({ status: "graded" }).eq("id", sub.id));
  }
}

export async function writingResult(ctx: UserContext, attemptId: string) {
  const { attempt, subs } = await readAttempt(ctx, attemptId);
  const test = await writingTest(attempt.test_ref);
  const jobs = await readJobs(subs.map((s) => s.ai_job_id).filter((x): x is string => Boolean(x)));
  const feedback = check<{ id: string; writing_submission_id: string; overall: number; result: WritingResult }[]>(
    await ctx.db.from("feedback").select("id, writing_submission_id, overall, result").in("writing_submission_id", subs.map((s) => s.id)),
  );
  const fbBySub = new Map(feedback.map((f) => [f.writing_submission_id, f]));
  const tasks: WritingTaskView[] = [];
  for (const s of subs) {
    const fb = fbBySub.get(s.id);
    const job = s.ai_job_id ? jobs.get(s.ai_job_id) : undefined;
    const state: WritingTaskView["state"] =
      fb ? "done"
      : s.status === "too_short" ? "too_short"
      : s.status === "submitted" || s.status === "draft" ? "empty"
      : s.status === "failed" ? "failed"
      : await waitingState(ctx, job);
    tasks.push({
      task: s.task,
      submissionId: s.id,
      prompt: publicPrompt(promptOf(test, s.task)),
      text: s.text,
      sentences: splitSentences(s.text),
      wordCount: s.word_count,
      state,
      failReason: state === "failed" ? failReason(job?.last_error ?? null) : null,
      feedback: fb ? { id: fb.id, overall: Number(fb.overall), result: { ...fb.result, issues: fb.result.issues.map((i) => ({ ...i, grammarTopic: grammarTopicFor(i.type) })) } } : null,
    });
  }
  const t1 = tasks.find((t) => t.task === 1)?.feedback?.overall;
  const t2 = tasks.find((t) => t.task === 2)?.feedback?.overall;
  return {
    attempt: { id: attempt.id, testId: test.id, testName: test.name, scope: attempt.scope, status: attempt.status, submittedAt: attempt.submitted_at, module: attempt.module },
    tasks,
    // Whole-test band only when the full test was taken and both tasks are graded.
    testBand: attempt.scope === "full" && t1 !== undefined && t2 !== undefined ? writingTestBand(t1, t2) : null,
  };
}

/** Called by the result page every 15 s while something is pending: runs due jobs, then stores results. */
export async function refreshWriting(ctx: UserContext, attemptId: string) {
  const { subs } = await readAttempt(ctx, attemptId);
  if (subs.some((s) => s.status === "grading")) {
    await runPending({ max: 3 });
    await materialize(ctx, attemptId);
  }
  return writingResult(ctx, attemptId);
}

/** "Chấm lại" after a failed job. */
export async function regradeWriting(ctx: UserContext, attemptId: string, task: number) {
  const { subs } = await readAttempt(ctx, attemptId);
  const sub = subs.find((s) => s.task === task);
  if (!sub?.ai_job_id || (sub.status !== "failed" && sub.status !== "grading")) throw new ConflictError("Nothing to regrade");
  await requeueJob(sub.ai_job_id);
  check(await ctx.db.from("writing_submissions").update({ status: "grading" }).eq("id", sub.id));
  return refreshWriting(ctx, attemptId);
}

/** Drops an unsubmitted sitting ("Thoát" without saving is not offered; used by tests and "Làm lại"). */
export async function discardWriting(ctx: UserContext, attemptId: string) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "draft") throw new ConflictError("Already submitted");
  check(await ctx.db.from("writing_attempts").delete().eq("id", attemptId));
}
