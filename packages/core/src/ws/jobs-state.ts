// What a grading page shows for a queued job, and shared bits of the S4 services.
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import { quotaStatus } from "../ai/budget";
import { aiAvailable } from "../ai/jobs";
import { db } from "../db/admin";
import type { UserContext } from "../user-context";
import { check as checkResult } from "../db/check";

export type GradeState = "grading" | "quota" | "nokey" | "failed" | "done";
export type JobInfo = { id: string; status: "pending" | "running" | "done" | "failed"; result: unknown; last_error: string | null; next_run_at: string };

export function check<T>(res: { data: unknown; error: unknown }): T {
  return checkResult<T>(res as { data: T | null; error: unknown });
}

export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: DEFAULT_TIMEZONE }).format(now);

export async function readJobs(ids: string[]): Promise<Map<string, JobInfo>> {
  if (!ids.length) return new Map();
  const rows = check<JobInfo[]>(await db().from("ai_jobs").select("id, status, result, last_error, next_run_at").in("id", ids));
  return new Map(rows.map((r) => [r.id, r]));
}

/** "Hết lượt" when today's cap (app or user) is reached, "Chưa cấu hình AI" without a key, else still grading. */
export async function waitingState(ctx: UserContext, job: JobInfo | undefined): Promise<GradeState> {
  if (!job) return "failed";
  // A finished job without stored feedback (e.g. answered from the AI cache at submit) is stored by the next refresh.
  if (job.status === "done") return "grading";
  if (job.status === "failed") return "failed";
  if (!aiAvailable()) return "nokey";
  if (job.last_error === "quota" || (await quotaStatus(today(), ctx.userId)) !== "ok") return "quota";
  return "grading";
}

/** Reasons shown after "Chấm lỗi:" (keys translated by the web app). */
export function failReason(lastError: string | null): string {
  if (!lastError) return "unknown";
  if (lastError.startsWith("invalid_json")) return "invalid_json";
  if (lastError.startsWith("network")) return "network";
  if (lastError.startsWith("Missing GEMINI")) return "config";
  return "unknown";
}

/** Puts a failed job back in the queue ("Chấm lại"). */
export async function requeueJob(jobId: string): Promise<void> {
  check(await db().from("ai_jobs").update({ status: "pending", attempts: 0, last_error: null, next_run_at: new Date().toISOString(), started_at: null }).eq("id", jobId));
}

export async function userLang(ctx: UserContext): Promise<"vi" | "en"> {
  const row = check<{ locale: string } | null>(await ctx.db.from("user_settings").select("locale").eq("user_id", ctx.userId).maybeSingle());
  return row?.locale === "en" ? "en" : "vi";
}

/** F1 banner: can AI grade right now? */
export async function aiQuota(ctx: UserContext): Promise<{ aiAvailable: boolean; quotaOk: boolean }> {
  return { aiAvailable: aiAvailable(), quotaOk: (await quotaStatus(today(), ctx.userId)) === "ok" };
}

/** +1 per mistake type in a newly graded piece (several of one type count once). Server only (RLS blocks learners). */
export async function countMistakes(
  userId: string,
  skill: "writing" | "speaking",
  feedbackId: string,
  types: { type: string; criterion: string; quote: string; fix: string }[],
): Promise<void> {
  if (!types.length) return;
  const existing = check<{ id: string; type: string; count: number }[]>(
    await db().from("writing_speaking_mistakes").select("id, type, count").eq("user_id", userId).eq("skill", skill).in("type", types.map((t) => t.type)),
  );
  const byType = new Map(existing.map((r) => [r.type, r]));
  const now = new Date().toISOString();
  for (const t of types) {
    const row = byType.get(t.type);
    const patch = { last_seen_at: now, last_quote: t.quote, last_fix: t.fix, feedback_id: feedbackId, criterion: t.criterion };
    if (row) check(await db().from("writing_speaking_mistakes").update({ ...patch, count: row.count + 1 }).eq("id", row.id));
    else check(await db().from("writing_speaking_mistakes").insert({ ...patch, user_id: userId, skill, type: t.type, count: 1 }));
  }
}

/** Inserts the feedback row once; false when another request already wrote it. */
export async function insertFeedbackOnce(row: {
  user_id: string;
  skill: "writing" | "speaking";
  kind: string;
  writing_submission_id?: string;
  attempt_id?: string;
  ai_job_id: string;
  overall: number;
  result: unknown;
  lang: string;
}): Promise<string | null> {
  const { data, error } = await db().from("feedback").insert(row as never).select("id").single();
  if (error) {
    if ((error as { code?: string }).code === "23505") return null;
    throw new Error(error.message);
  }
  return (data as { id: string }).id;
}
