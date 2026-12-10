import { AppError } from "@exam-prep/shared";
import { WRITING_JOB, writingResultSchema, type WritingResult } from "../../domain/feedback-schema";
import { finalizeWriting, mistakeTypes } from "../../domain/finalize";
import { grammarTopicFor } from "../../domain/grammar-map";
import { failReason, type GradeState } from "../../domain/grading-jobs";
import { countWords, splitSentences, writingTestBand } from "../../domain/text";
import { promptOf, publicPrompt } from "../../domain/writing-attempt";
import { waitingState } from "../grading";
import { writingTest } from "../prompts";
import { readAttempt, type WritingPorts } from "./writing-ports";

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

export async function materialize(ports: WritingPorts, attemptId: string): Promise<void> {
  const { subs } = await readAttempt(ports, attemptId);
  const waiting = subs.filter((s) => s.status === "grading" && s.ai_job_id);
  if (!waiting.length) return;
  const jobs = await ports.jobs.read(waiting.map((s) => s.ai_job_id!));
  const lang = await ports.jobs.lang(ports.userId);
  for (const sub of waiting) {
    const job = jobs.get(sub.ai_job_id!);
    if (!job) continue;
    if (job.status === "failed") {
      await ports.writing.updateSubmission(sub.id, { status: "failed" });
      continue;
    }
    if (job.status !== "done") continue;
    let result;
    try {
      result = finalizeWriting(writingResultSchema.parse(job.result), {
        text: sub.text,
        sentences: splitSentences(sub.text),
        wordCount: countWords(sub.text),
      });
    } catch {
      await ports.writing.updateSubmission(sub.id, { status: "failed" });
      continue;
    }
    const feedbackId = await ports.feedback.insertOnce({
      user_id: ports.userId,
      skill: "writing",
      kind: WRITING_JOB,
      writing_submission_id: sub.id,
      ai_job_id: job.id,
      overall: result.bands.overall,
      result,
      lang,
    });
    if (feedbackId) await ports.feedback.countMistakes(ports.userId, "writing", feedbackId, mistakeTypes(result.issues));
    await ports.writing.updateSubmission(sub.id, { status: "graded" });
  }
}

export async function writingResult(ports: WritingPorts, attemptId: string) {
  const { attempt, subs } = await readAttempt(ports, attemptId);
  const test = await writingTest(ports.prompts, attempt.test_ref);
  const jobs = await ports.jobs.read(subs.map((s) => s.ai_job_id).filter((x): x is string => Boolean(x)));
  const feedback = await ports.writing.feedbackOf(subs.map((s) => s.id));
  const fbBySub = new Map(feedback.map((f) => [f.writing_submission_id, f]));
  const tasks: WritingTaskView[] = [];
  for (const s of subs) {
    const fb = fbBySub.get(s.id);
    const job = s.ai_job_id ? jobs.get(s.ai_job_id) : undefined;
    const state: WritingTaskView["state"] = fb
      ? "done"
      : s.status === "too_short"
        ? "too_short"
        : s.status === "submitted" || s.status === "draft"
          ? "empty"
          : s.status === "failed"
            ? "failed"
            : await waitingState(ports.jobs, ports.userId, job);
    tasks.push({
      task: s.task,
      submissionId: s.id,
      prompt: publicPrompt(promptOf(test, s.task)),
      text: s.text,
      sentences: splitSentences(s.text),
      wordCount: s.word_count,
      state,
      failReason: state === "failed" ? failReason(job?.last_error ?? null) : null,
      feedback: fb
        ? {
            id: fb.id,
            overall: Number(fb.overall),
            result: { ...fb.result, issues: fb.result.issues.map((i) => ({ ...i, grammarTopic: grammarTopicFor(i.type) })) },
          }
        : null,
    });
  }
  const t1 = tasks.find((t) => t.task === 1)?.feedback?.overall;
  const t2 = tasks.find((t) => t.task === 2)?.feedback?.overall;
  return {
    attempt: {
      id: attempt.id,
      testId: test.id,
      testName: test.name,
      scope: attempt.scope,
      status: attempt.status,
      submittedAt: attempt.submitted_at,
      module: attempt.module,
    },
    tasks,
    testBand: attempt.scope === "full" && t1 !== undefined && t2 !== undefined ? writingTestBand(t1, t2) : null,
  };
}

export async function refreshWriting(ports: WritingPorts, attemptId: string) {
  const { subs } = await readAttempt(ports, attemptId);
  if (subs.some((s) => s.status === "grading")) {
    await ports.jobs.runPending(3);
    await materialize(ports, attemptId);
  }
  return writingResult(ports, attemptId);
}

export async function regradeWriting(ports: WritingPorts, attemptId: string, task: number) {
  const { subs } = await readAttempt(ports, attemptId);
  const sub = subs.find((s) => s.task === task);
  if (!sub?.ai_job_id || (sub.status !== "failed" && sub.status !== "grading")) throw new AppError("nothing_to_regrade");
  await ports.jobs.requeue(sub.ai_job_id);
  await ports.writing.updateSubmission(sub.id, { status: "grading" });
  return refreshWriting(ports, attemptId);
}

export async function discardWriting(ports: WritingPorts, attemptId: string) {
  const { attempt } = await readAttempt(ports, attemptId);
  if (attempt.status !== "draft") throw new AppError("already_submitted");
  await ports.writing.removeAttempt(attemptId);
}
