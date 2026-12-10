import { quotaStatus } from "../../../platform/ai/ai-budget";
import { aiAvailable, enqueue, runPending } from "../../../platform/ai/ai-jobs";
import { check } from "../../../platform/database/check-result";
import { db } from "../../../platform/database/supabase-admin";
import type { DbClient } from "../../../platform/user-context";
import { today, type JobInfo } from "../domain/grading-jobs";
import type { FeedbackLedger, GradingJobs } from "../domain/ws-repository";

const UNIQUE_VIOLATION = "23505";

export const supabaseGradingJobs = (client: DbClient): GradingJobs => ({
  async enqueue(kind, input, userId) {
    return (await enqueue(kind, input, userId)).jobId;
  },
  async runPending(max) {
    await runPending({ max });
  },
  async read(ids) {
    if (!ids.length) return new Map();
    const rows = check<JobInfo[]>(
      (await db().from("ai_jobs").select("id, status, result, last_error, next_run_at").in("id", ids)) as never,
    );
    return new Map(rows.map((row) => [row.id, row]));
  },
  async requeue(jobId) {
    check(
      await db()
        .from("ai_jobs")
        .update({ status: "pending", attempts: 0, last_error: null, next_run_at: new Date().toISOString(), started_at: null })
        .eq("id", jobId),
    );
  },
  aiAvailable,
  async quotaOk(userId) {
    return (await quotaStatus(today(), userId)) === "ok";
  },
  async lang(userId) {
    const row = check<{ locale: string } | null>(await client.from("user_settings").select("locale").eq("user_id", userId).maybeSingle());
    return row?.locale === "en" ? "en" : "vi";
  },
});

export const supabaseFeedbackLedger = (): FeedbackLedger => ({
  async countMistakes(userId, skill, feedbackId, seen) {
    if (!seen.length) return;
    const existing = check<{ id: string; type: string; count: number }[]>(
      await db()
        .from("writing_speaking_mistakes")
        .select("id, type, count")
        .eq("user_id", userId)
        .eq("skill", skill)
        .in(
          "type",
          seen.map((mistake) => mistake.type),
        ),
    );
    const byType = new Map(existing.map((row) => [row.type, row]));
    const now = new Date().toISOString();
    for (const mistake of seen) {
      const row = byType.get(mistake.type);
      const patch = {
        last_seen_at: now,
        last_quote: mistake.quote,
        last_fix: mistake.fix,
        feedback_id: feedbackId,
        criterion: mistake.criterion,
      };
      if (row)
        check(
          await db()
            .from("writing_speaking_mistakes")
            .update({ ...patch, count: row.count + 1 })
            .eq("id", row.id),
        );
      else
        check(
          await db()
            .from("writing_speaking_mistakes")
            .insert({ ...patch, user_id: userId, skill, type: mistake.type, count: 1 }),
        );
    }
  },
  async insertOnce(record) {
    const { data, error } = await db()
      .from("feedback")
      .insert(record as never)
      .select("id")
      .single();
    if ((error as { code?: string } | null)?.code === UNIQUE_VIOLATION) return null;
    if (error) throw new Error(error.message);
    return (data as { id: string }).id;
  },
});
