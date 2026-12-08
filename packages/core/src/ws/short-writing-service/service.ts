import { enqueue, runPending } from "../../ai/jobs";
import { ConflictError, NotFoundError } from "../../errors";
import { UNIT_TOPICS } from "../../road/curriculum";
import type { UserContext } from "../../user-context";
import { aiQuota, check, failReason, readJobs, requeueJob, userLang, waitingState, type GradeState } from "../jobs-state";
import { SHORT_PROMPTS, canSubmitShort, shortModeOf, type ShortMode } from "../short-text";
import { countWords, splitSentences } from "../text";
import { GradeShortInput, SHORT_PROMPT_VERSION, ShortResult, finalizeShort, gradeShortWriting, shortResultSchema, text } from "./grading";

export type Row = {
  id: string; mode: ShortMode; unit: number; variant: number; text: string; word_count: number; status: "draft" | "grading" | "graded" | "failed";
  saved_at: string | null; submitted_at: string | null; ai_job_id: string | null; score: number | null; result: ShortResult | null;
};
export const COLS = "id, mode, unit, variant, text, word_count, status, saved_at, submitted_at, ai_job_id, score, result";

export type ShortWritingView = {
  id: string;
  mode: ShortMode;
  unit: number;
  variant: number;
  /** Grammar of the unit (`road.grammar.<slug>`) and theme (`road.topic.<slug>`). */
  grammar: string;
  topic: string;
  text: string;
  wordCount: number;
  savedAt: string | null;
  state: "draft" | GradeState;
  failReason: string | null;
  result: ShortResult | null;
  aiAvailable: boolean;
  quotaOk: boolean;
};

export async function readRow(ctx: UserContext, id: string): Promise<Row> {
  const row = check<Row | null>(await ctx.db.from("short_writing_attempts").select(COLS).eq("id", id).maybeSingle());
  if (!row) throw new NotFoundError("Short writing not found");
  return row;
}

export async function view(ctx: UserContext, row: Row): Promise<ShortWritingView> {
  const job = row.ai_job_id ? (await readJobs([row.ai_job_id])).get(row.ai_job_id) : undefined;
  const state: ShortWritingView["state"] =
    row.status === "draft" ? "draft"
    : row.status === "graded" ? "done"
    : row.status === "failed" ? "failed"
    : await waitingState(ctx, job);
  return {
    id: row.id,
    mode: row.mode,
    unit: row.unit,
    variant: row.variant,
    grammar: SHORT_PROMPTS[row.unit].grammar,
    topic: UNIT_TOPICS[row.unit - 1],
    text: row.text,
    wordCount: row.word_count,
    savedAt: row.saved_at,
    state,
    failReason: state === "failed" ? failReason(job?.last_error ?? null) : null,
    result: row.result ?? null,
    ...(await aiQuota(ctx)),
  };
}

/** Opens the draft of a unit (resumes the open one, else a new one on the next prompt variant). `fresh`: always a new one. */
export async function openShortWriting(ctx: UserContext, unit: number, opts: { fresh?: boolean } = {}): Promise<ShortWritingView> {
  if (!SHORT_PROMPTS[unit]) throw new NotFoundError("No short writing in this unit");
  const rows = check<Pick<Row, "id" | "status">[]>(
    await ctx.db.from("short_writing_attempts").select("id, status").eq("unit", unit).order("created_at", { ascending: false }),
  );
  const open = rows.find((r) => r.status === "draft");
  if (open && !opts.fresh) return view(ctx, await readRow(ctx, open.id));
  if (open) check(await ctx.db.from("short_writing_attempts").delete().eq("id", open.id));
  const submitted = rows.filter((r) => r.status !== "draft").length;
  const variant = submitted % SHORT_PROMPTS[unit].tasks.length;
  const row = check<Row>(
    await ctx.db.from("short_writing_attempts").insert({ user_id: ctx.userId, unit, mode: shortModeOf(unit), variant }).select(COLS).single(),
  );
  return view(ctx, row);
}

export async function saveShortWritingDraft(ctx: UserContext, id: string, input: { text: string }): Promise<{ savedAt: string }> {
  const row = await readRow(ctx, id);
  if (row.status !== "draft") throw new ConflictError("Already submitted");
  const savedAt = new Date().toISOString();
  const value = input.text.slice(0, 5000);
  check(await ctx.db.from("short_writing_attempts").update({ text: value, word_count: countWords(value), saved_at: savedAt }).eq("id", id));
  return { savedAt };
}

/** Submit: one grade_short_writing job (one AI call). Saved even when today's AI quota is used up. */
export async function submitShortWriting(ctx: UserContext, id: string, input: { text: string }): Promise<ShortWritingView> {
  const row = await readRow(ctx, id);
  if (row.status !== "draft") throw new ConflictError("Already submitted");
  const value = input.text.slice(0, 5000);
  if (!canSubmitShort(row.mode, value)) throw new ConflictError("Too short to submit");
  const prompt = SHORT_PROMPTS[row.unit];
  const job: GradeShortInput = {
    promptVersion: SHORT_PROMPT_VERSION,
    mode: row.mode,
    task: prompt.tasks[row.variant] ?? prompt.tasks[0],
    grammar: prompt.grammarEn,
    wordCount: countWords(value),
    sentences: splitSentences(value),
    lang: await userLang(ctx),
  };
  const { jobId } = await enqueue(gradeShortWriting.kind, job, ctx.userId);
  const now = new Date().toISOString();
  check(
    await ctx.db
      .from("short_writing_attempts")
      .update({ text: value, word_count: job.wordCount, status: "grading", submitted_at: now, saved_at: now, ai_job_id: jobId })
      .eq("id", id),
  );
  return refreshShortWriting(ctx, id);
}

/** Stores the result once the job is done (idempotent). */
export async function materialize(ctx: UserContext, row: Row): Promise<void> {
  if (row.status !== "grading" || !row.ai_job_id) return;
  const job = (await readJobs([row.ai_job_id])).get(row.ai_job_id);
  if (!job || (job.status !== "done" && job.status !== "failed")) return;
  let patch: Partial<Row> = { status: "failed" };
  if (job.status === "done") {
    try {
      const result = finalizeShort(shortResultSchema.parse(job.result));
      patch = { status: "graded", score: result.score, result };
    } catch {
      // Unusable result: shown as a failed grading with "Chấm lại".
    }
  }
  check(await ctx.db.from("short_writing_attempts").update(patch).eq("id", row.id).eq("status", "grading"));
}

export async function shortWritingResult(ctx: UserContext, id: string): Promise<ShortWritingView> {
  return view(ctx, await readRow(ctx, id));
}

/** Called by the screen while grading: runs due jobs, then stores the result. */
export async function refreshShortWriting(ctx: UserContext, id: string): Promise<ShortWritingView> {
  const row = await readRow(ctx, id);
  if (row.status === "grading") {
    await runPending({ max: 3 });
    await materialize(ctx, row);
  }
  return shortWritingResult(ctx, id);
}

/** "Chấm lại" after a failed grading. */
export async function regradeShortWriting(ctx: UserContext, id: string): Promise<ShortWritingView> {
  const row = await readRow(ctx, id);
  if (!row.ai_job_id || (row.status !== "failed" && row.status !== "grading")) throw new ConflictError("Nothing to regrade");
  await requeueJob(row.ai_job_id);
  check(await ctx.db.from("short_writing_attempts").update({ status: "grading" }).eq("id", id));
  return refreshShortWriting(ctx, id);
}
