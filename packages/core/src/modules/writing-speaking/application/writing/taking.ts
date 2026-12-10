import { AppError } from "@exam-prep/shared";
import { testXpRef } from "../../../progress";
import { PROMPT_VERSION, WRITING_JOB, type GradeWritingInput } from "../../domain/feedback-schema";
import { visualText } from "../../domain/prompts";
import { countWords, splitSentences, WRITING_FLOOR } from "../../domain/text";
import { promptOf, publicPrompt } from "../../domain/writing-attempt";
import { writingTest } from "../prompts";
import { readAttempt, type WritingPorts } from "./writing-ports";

export async function startWriting(ports: WritingPorts, input: { testId: string; tasks: number[] }): Promise<{ attemptId: string }> {
  const test = await writingTest(ports.prompts, input.testId);
  const tasks = [...new Set(input.tasks)].filter((t) => t === 1 || t === 2).sort();
  if (!tasks.length) throw new AppError("pick_at_least_one_task");
  const open = await ports.writing.latestDraft(test.id);
  if (open && open.tasks.join() === tasks.join()) return { attemptId: open.id };
  const attemptId = await ports.writing.createAttempt(ports.userId, {
    test_ref: test.id,
    module: test.module,
    scope: tasks.length === 2 ? "full" : "task",
    tasks,
  });
  await ports.writing.createSubmissions(
    ports.userId,
    attemptId,
    tasks.map((task) => ({ prompt_ref: promptOf(test, task).id, task: task as 1 | 2 })),
  );
  return { attemptId };
}

export async function writingForTaking(ports: WritingPorts, attemptId: string) {
  const { attempt, subs } = await readAttempt(ports, attemptId);
  const test = await writingTest(ports.prompts, attempt.test_ref);
  return {
    attempt: {
      id: attempt.id,
      testId: test.id,
      testName: test.name,
      scope: attempt.scope,
      status: attempt.status,
      elapsedSeconds: attempt.time_spent_seconds ?? 0,
    },
    tasks: subs.map((s) => ({ task: s.task, prompt: publicPrompt(promptOf(test, s.task)), text: s.text, savedAt: s.saved_at })),
  };
}

export async function saveWritingDraft(
  ports: WritingPorts,
  attemptId: string,
  input: { task: number; text: string; elapsedSeconds: number },
) {
  const { attempt } = await readAttempt(ports, attemptId);
  if (attempt.status !== "draft") throw new AppError("already_submitted");
  const savedAt = ports.now().toISOString();
  await ports.writing.updateTask(attemptId, input.task, { text: input.text, word_count: countWords(input.text), saved_at: savedAt });
  await ports.writing.updateAttempt(attemptId, { time_spent_seconds: input.elapsedSeconds });
  return { savedAt };
}

export type WritingSubmitResult = {
  attemptId: string;
  xp: number;
  tasks: { task: number; status: "too_short" | "grading" | "draft"; wordCount: number }[];
};

export async function submitWriting(
  ports: WritingPorts,
  attemptId: string,
  input: { texts: Record<string, string>; elapsedSeconds: number },
): Promise<WritingSubmitResult> {
  const { attempt, subs } = await readAttempt(ports, attemptId);
  if (attempt.status !== "draft") throw new AppError("already_submitted");
  const test = await writingTest(ports.prompts, attempt.test_ref);
  const lang = await ports.jobs.lang(ports.userId);
  const now = ports.now().toISOString();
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
        promptVersion: PROMPT_VERSION,
        task: sub.task,
        variant: prompt.variant,
        type: prompt.type,
        prompt: prompt.prompt_text,
        visual: visualText(prompt),
        minWords: prompt.min_words,
        wordCount: words,
        sentences: splitSentences(text),
        lang,
      };
      jobId = await ports.jobs.enqueue(WRITING_JOB, job, ports.userId);
    }
    await ports.writing.updateSubmission(sub.id, {
      text,
      word_count: words,
      status: status === "draft" ? "submitted" : status,
      submitted_at: now,
      ai_job_id: jobId,
    });
    out.push({ task: sub.task, status, wordCount: words });
  }
  await ports.writing.updateAttempt(attemptId, { status: "submitted", submitted_at: now, time_spent_seconds: input.elapsedSeconds });
  const xp = (await ports.xp.awardSubmitOnce(testXpRef(attempt.test_ref, attempt.tasks))) ? 20 : 0;
  return { attemptId, xp, tasks: out };
}
