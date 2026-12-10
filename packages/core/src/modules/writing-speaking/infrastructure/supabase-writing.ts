import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { AttemptRow, AttemptSummary, SubmissionRow, WritingFeedbackRow, WritingStore } from "../domain/writing-attempt";

const ATTEMPT_COLUMNS = "id, test_ref, module, scope, tasks, status, time_spent_seconds, submitted_at, created_at";
const SUBMISSION_COLUMNS = "id, attempt_id, prompt_ref, task, text, word_count, status, saved_at, ai_job_id";

export const supabaseWriting = (client: DbClient): WritingStore => ({
  async findAttempt(id) {
    return check<AttemptRow | null>((await client.from("writing_attempts").select(ATTEMPT_COLUMNS).eq("id", id).maybeSingle()) as never);
  },
  async submissions(attemptId) {
    return check<SubmissionRow[]>(
      (await client.from("writing_submissions").select(SUBMISSION_COLUMNS).eq("attempt_id", attemptId).order("task")) as never,
    );
  },
  async attemptSummaries() {
    return check<AttemptSummary[]>(
      (await client.from("writing_attempts").select("id, test_ref, status, tasks").order("created_at", { ascending: false })) as never,
    );
  },
  async latestDraft(testRef) {
    const rows = check<Pick<AttemptRow, "id" | "tasks">[]>(
      (await client
        .from("writing_attempts")
        .select("id, tasks")
        .eq("test_ref", testRef)
        .eq("status", "draft")
        .order("created_at", { ascending: false })
        .limit(1)) as never,
    );
    return rows[0] ?? null;
  },
  async createAttempt(userId, row) {
    return check<{ id: string }>(
      (await client
        .from("writing_attempts")
        .insert({ ...row, user_id: userId })
        .select("id")
        .single()) as never,
    ).id;
  },
  async createSubmissions(userId, attemptId, rows) {
    check(await client.from("writing_submissions").insert(rows.map((row) => ({ ...row, user_id: userId, attempt_id: attemptId }))));
  },
  async updateAttempt(id, patch) {
    check(await client.from("writing_attempts").update(patch).eq("id", id));
  },
  async updateSubmission(id, patch) {
    check(await client.from("writing_submissions").update(patch).eq("id", id));
  },
  async updateTask(attemptId, task, patch) {
    check(await client.from("writing_submissions").update(patch).eq("attempt_id", attemptId).eq("task", task));
  },
  async removeAttempt(id) {
    check(await client.from("writing_attempts").delete().eq("id", id));
  },
  async feedbackOf(submissionIds) {
    return check<WritingFeedbackRow[]>(
      (await client
        .from("feedback")
        .select("id, writing_submission_id, overall, result")
        .in("writing_submission_id", submissionIds)) as never,
    );
  },
});
