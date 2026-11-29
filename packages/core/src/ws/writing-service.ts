// S4 F1–F3: Writing tests, drafts, submit, grading result.
import { listOf, type ListSpec } from "@exam-prep/shared";
import { enqueue, runPending } from "../ai/jobs";
import { ConflictError, NotFoundError } from "../errors";
import { awardXpOnce, testXpRef } from "../progress/service";
import type { UserContext } from "../user-context";
import { gradeWriting, PROMPT_VERSION, type GradeWritingInput, type WritingResult } from "./ai-handlers";
import { finalizeWriting, mistakeTypes } from "./finalize";
import { grammarTopicFor } from "./grammar-map";
import { aiQuota, check, countMistakes, failReason, insertFeedbackOnce, readJobs, requeueJob, userLang, waitingState, type GradeState } from "./jobs-state";
import { visualText, writingTest, writingTests, type WritingPrompt, type WritingTest } from "./prompts-repo";
import { countWords, splitSentences, WRITING_FLOOR, writingTestBand } from "./text";

type AttemptRow = {
  id: string; test_ref: string; module: string; scope: "full" | "task"; tasks: number[]; status: "draft" | "submitted";
  time_spent_seconds: number | null; submitted_at: string | null; created_at: string;
};
type SubmissionRow = {
  id: string; attempt_id: string; prompt_ref: string; task: 1 | 2; text: string; word_count: number;
  status: "draft" | "submitted" | "too_short" | "grading" | "graded" | "failed"; saved_at: string | null; ai_job_id: string | null;
};

const ATTEMPT_COLS = "id, test_ref, module, scope, tasks, status, time_spent_seconds, submitted_at, created_at";
const SUB_COLS = "id, attempt_id, prompt_ref, task, text, word_count, status, saved_at, ai_job_id";

function promptOf(test: WritingTest, task: number): WritingPrompt {
  return task === 1 ? test.task1 : test.task2;
}

// ---- F1 list ----

type WritingListItem = { name: string; topic: string | null; task1: { type: string }; task2: { type: string } };

/** L13: by Task 1 type then test number, 12 per page; search the test name; filters topic and type (Task 1 or Task 2 type). */
export const WRITING_LIST: ListSpec<WritingListItem> = {
  mode: "page",
  size: 12,
  text: (x) => x.name,
  filters: { topic: (x) => x.topic, type: (x) => [x.task1.type, x.task2.type] },
};

export async function listWriting(ctx: UserContext, module: "academic" | "general", raw: Record<string, string | undefined> = {}) {
  const tests = await writingTests();
  const attempts = check<{ id: string; test_ref: string; status: string; tasks: number[] }[]>(
    await ctx.db.from("writing_attempts").select("id, test_ref, status, tasks").order("created_at", { ascending: false }),
  );
  const done = new Set(attempts.filter((a) => a.status === "submitted").map((a) => a.test_ref));
  const open = new Map<string, string>();
  for (const a of attempts) if (a.status === "draft" && !open.has(a.test_ref)) open.set(a.test_ref, a.id);
  const all = tests.map((t) => ({
    id: t.id,
    name: t.name,
    module: t.module,
    topic: t.topic,
    task1: { type: t.task1.type, tone: t.task1.letter_tone },
    task2: { type: t.task2.type },
    done: done.has(t.id),
    openAttemptId: open.get(t.id) ?? null,
  }));
  // "Mới": the two newest tests of the module that were never done.
  const shown = all.filter((t) => t.module === module);
  const fresh = new Set(shown.filter((t) => !t.done).slice(-2).map((t) => t.id));
  const cards = shown.map((t) => ({ ...t, isNew: fresh.has(t.id) }));
  const ordered = [...cards].sort((a, b) => a.task1.type.localeCompare(b.task1.type) || a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1));
  return { tests: cards, list: listOf(ordered, raw, WRITING_LIST), ...(await aiQuota(ctx)) };
}

// ---- F2 take ----

/** Starts (or resumes the open draft of) a sitting. tasks [1,2] = whole test, counts toward band. */
export async function startWriting(ctx: UserContext, input: { testId: string; tasks: number[] }): Promise<{ attemptId: string }> {
  const test = await writingTest(input.testId);
  const tasks = [...new Set(input.tasks)].filter((t) => t === 1 || t === 2).sort();
  if (!tasks.length) throw new ConflictError("Pick at least one task");
  const open = check<{ id: string; tasks: number[] }[]>(
    await ctx.db.from("writing_attempts").select("id, tasks").eq("test_ref", test.id).eq("status", "draft").order("created_at", { ascending: false }).limit(1),
  )[0];
  if (open && open.tasks.join() === tasks.join()) return { attemptId: open.id };
  const attempt = check<{ id: string }>(
    await ctx.db.from("writing_attempts").insert({ user_id: ctx.userId, test_ref: test.id, module: test.module, scope: tasks.length === 2 ? "full" : "task", tasks }).select("id").single(),
  );
  check(await ctx.db.from("writing_submissions").insert(tasks.map((task) => ({ user_id: ctx.userId, attempt_id: attempt.id, prompt_ref: promptOf(test, task).id, task }))));
  return { attemptId: attempt.id };
}

async function readAttempt(ctx: UserContext, id: string): Promise<{ attempt: AttemptRow; subs: SubmissionRow[] }> {
  const attempt = check<AttemptRow | null>(await ctx.db.from("writing_attempts").select(ATTEMPT_COLS).eq("id", id).maybeSingle());
  if (!attempt) throw new NotFoundError("Writing attempt not found");
  const subs = check<SubmissionRow[]>(await ctx.db.from("writing_submissions").select(SUB_COLS).eq("attempt_id", id).order("task"));
  return { attempt, subs };
}

function publicPrompt(p: WritingPrompt) {
  return {
    id: p.id, task: p.task, variant: p.variant, type: p.type, tone: p.letter_tone, topic: p.topic, text: p.prompt_text,
    chart: p.chart, imagePath: p.image_path, imageAlt: p.image_alt, minWords: p.min_words, minutes: p.minutes,
  };
}

export async function writingForTaking(ctx: UserContext, attemptId: string) {
  const { attempt, subs } = await readAttempt(ctx, attemptId);
  const test = await writingTest(attempt.test_ref);
  return {
    attempt: { id: attempt.id, testId: test.id, testName: test.name, scope: attempt.scope, status: attempt.status, elapsedSeconds: attempt.time_spent_seconds ?? 0 },
    tasks: subs.map((s) => ({ task: s.task, prompt: publicPrompt(promptOf(test, s.task)), text: s.text, savedAt: s.saved_at })),
  };
}

export async function saveWritingDraft(ctx: UserContext, attemptId: string, input: { task: number; text: string; elapsedSeconds: number }) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "draft") throw new ConflictError("Already submitted");
  const savedAt = new Date().toISOString();
  check(await ctx.db.from("writing_submissions").update({ text: input.text, word_count: countWords(input.text), saved_at: savedAt }).eq("attempt_id", attemptId).eq("task", input.task));
  check(await ctx.db.from("writing_attempts").update({ time_spent_seconds: input.elapsedSeconds }).eq("id", attemptId));
  return { savedAt };
}

export type WritingSubmitResult = { attemptId: string; xp: number; tasks: { task: number; status: "too_short" | "grading" | "draft"; wordCount: number }[] };

/**
 * Submit: each task with at least the floor (75 / 125 words) gets one grade_writing job; shorter → too_short, no job.
 * An empty task of a whole test stays ungraded. +20 XP once per sitting.
 */
export async function submitWriting(ctx: UserContext, attemptId: string, input: { texts: Record<string, string>; elapsedSeconds: number }): Promise<WritingSubmitResult> {
  const { attempt, subs } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "draft") throw new ConflictError("Already submitted");
  const test = await writingTest(attempt.test_ref);
  const lang = await userLang(ctx);
  const now = new Date().toISOString();
  const out: WritingSubmitResult["tasks"] = [];
  for (const sub of subs) {
    const text = (input.texts[String(sub.task)] ?? sub.text).slice(0, 20000);
    const words = countWords(text);
    const prompt = promptOf(test, sub.task);
    let status: "too_short" | "grading" | "draft" = "grading";
    let jobId: string | null = null;
    if (words === 0 && attempt.scope === "full") status = "draft";
    else if (words < WRITING_FLOOR[sub.task]) status = "too_short";
    else {
      const job: GradeWritingInput = {
        promptVersion: PROMPT_VERSION, task: sub.task, variant: prompt.variant, type: prompt.type, prompt: prompt.prompt_text,
        visual: visualText(prompt), minWords: prompt.min_words, wordCount: words, sentences: splitSentences(text), lang,
      };
      jobId = (await enqueue(gradeWriting.kind, job, ctx.userId)).jobId;
    }
    check(await ctx.db.from("writing_submissions").update({ text, word_count: words, status: status === "draft" ? "submitted" : status, submitted_at: now, ai_job_id: jobId }).eq("id", sub.id));
    out.push({ task: sub.task, status, wordCount: words });
  }
  check(await ctx.db.from("writing_attempts").update({ status: "submitted", submitted_at: now, time_spent_seconds: input.elapsedSeconds }).eq("id", attemptId));
  const xp = (await awardXpOnce(ctx, "writing_submit", testXpRef(attempt.test_ref, attempt.tasks))) ? 20 : 0;
  return { attemptId, xp, tasks: out };
}

// ---- F3 result ----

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
async function materialize(ctx: UserContext, attemptId: string): Promise<void> {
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
