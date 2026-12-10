import { AppError } from "@exam-prep/shared";
import { enqueue } from "../../../platform/ai/ai-jobs";
import { awardXpOnce, testXpRef } from "../../progress";
import type { UserContext } from "../../../platform/user-context";
import { gradeWriting, PROMPT_VERSION, type GradeWritingInput } from "../infrastructure/ai-handlers";
import { check, userLang } from "../jobs-state";
import { visualText, writingTest } from "../prompts-repo";
import { countWords, splitSentences, WRITING_FLOOR } from "../domain/text";
import { promptOf, publicPrompt, readAttempt } from "./repo";

export async function startWriting(ctx: UserContext, input: { testId: string; tasks: number[] }): Promise<{ attemptId: string }> {
  const test = await writingTest(input.testId);
  const tasks = [...new Set(input.tasks)].filter((t) => t === 1 || t === 2).sort();
  if (!tasks.length) throw new AppError("pick_at_least_one_task");
  const open = check<{ id: string; tasks: number[] }[]>(
    await ctx.db
      .from("writing_attempts")
      .select("id, tasks")
      .eq("test_ref", test.id)
      .eq("status", "draft")
      .order("created_at", { ascending: false })
      .limit(1),
  )[0];
  if (open && open.tasks.join() === tasks.join()) return { attemptId: open.id };
  const attempt = check<{ id: string }>(
    await ctx.db
      .from("writing_attempts")
      .insert({ user_id: ctx.userId, test_ref: test.id, module: test.module, scope: tasks.length === 2 ? "full" : "task", tasks })
      .select("id")
      .single(),
  );
  check(
    await ctx.db
      .from("writing_submissions")
      .insert(tasks.map((task) => ({ user_id: ctx.userId, attempt_id: attempt.id, prompt_ref: promptOf(test, task).id, task }))),
  );
  return { attemptId: attempt.id };
}

export async function writingForTaking(ctx: UserContext, attemptId: string) {
  const { attempt, subs } = await readAttempt(ctx, attemptId);
  const test = await writingTest(attempt.test_ref);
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

export async function saveWritingDraft(ctx: UserContext, attemptId: string, input: { task: number; text: string; elapsedSeconds: number }) {
  const { attempt } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "draft") throw new AppError("already_submitted");
  const savedAt = new Date().toISOString();
  check(
    await ctx.db
      .from("writing_submissions")
      .update({ text: input.text, word_count: countWords(input.text), saved_at: savedAt })
      .eq("attempt_id", attemptId)
      .eq("task", input.task),
  );
  check(await ctx.db.from("writing_attempts").update({ time_spent_seconds: input.elapsedSeconds }).eq("id", attemptId));
  return { savedAt };
}

export type WritingSubmitResult = {
  attemptId: string;
  xp: number;
  tasks: { task: number; status: "too_short" | "grading" | "draft"; wordCount: number }[];
};

export async function submitWriting(
  ctx: UserContext,
  attemptId: string,
  input: { texts: Record<string, string>; elapsedSeconds: number },
): Promise<WritingSubmitResult> {
  const { attempt, subs } = await readAttempt(ctx, attemptId);
  if (attempt.status !== "draft") throw new AppError("already_submitted");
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
      jobId = (await enqueue(gradeWriting.kind, job, ctx.userId)).jobId;
    }
    check(
      await ctx.db
        .from("writing_submissions")
        .update({ text, word_count: words, status: status === "draft" ? "submitted" : status, submitted_at: now, ai_job_id: jobId })
        .eq("id", sub.id),
    );
    out.push({ task: sub.task, status, wordCount: words });
  }
  check(
    await ctx.db
      .from("writing_attempts")
      .update({ status: "submitted", submitted_at: now, time_spent_seconds: input.elapsedSeconds })
      .eq("id", attemptId),
  );
  const xp = (await awardXpOnce(ctx, "writing_submit", testXpRef(attempt.test_ref, attempt.tasks))) ? 20 : 0;
  return { attemptId, xp, tasks: out };
}
