import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { FeedbackStore, MistakeRow, SpeakingHistoryRow, WritingHistoryRow } from "../domain/feedback-history";
import type { FeedbackRow, RewriteAttemptRow } from "../domain/rewrite-cards";

const FEEDBACK_COLUMNS = "id, skill, created_at, result";
const REWRITE_COLUMNS = "feedback_id, card_key, input_mode, fixed_count, total, revealed, xp_awarded, created_at, text";
const WRITING_HISTORY = "id, test_ref, scope, tasks, submitted_at, writing_submissions(id, task, status, ai_job_id, feedback(overall))";
const SPEAKING_HISTORY = "id, kind, topic, parts, submitted_at, ai_job_id, test_ref, feedback(overall), speaking_submissions(status)";
const MISTAKE_COLUMNS = "id, skill, criterion, type, count, last_seen_at, last_quote, last_fix";

export const supabaseFeedbackStore = (client: DbClient): FeedbackStore => ({
  async find(id) {
    return check<FeedbackRow | null>((await client.from("feedback").select(FEEDBACK_COLUMNS).eq("id", id).maybeSingle()) as never);
  },
  async earlier(skill, before, limit) {
    return check<FeedbackRow[]>(
      (await client
        .from("feedback")
        .select(FEEDBACK_COLUMNS)
        .eq("skill", skill)
        .lt("created_at", before)
        .order("created_at", { ascending: false })
        .limit(limit)) as never,
    );
  },
  async rewriteHistory(feedbackIds) {
    if (!feedbackIds.length) return [];
    return check<RewriteAttemptRow[]>(
      (await client.from("rewrite_attempts").select(REWRITE_COLUMNS).in("feedback_id", feedbackIds).order("created_at")) as never,
    );
  },
  async addRewriteAttempt(userId, row) {
    check(await client.from("rewrite_attempts").insert({ ...row, user_id: userId }));
  },
  async writingHistory(limit) {
    return check<WritingHistoryRow[]>(
      (await client
        .from("writing_attempts")
        .select(WRITING_HISTORY)
        .eq("status", "submitted")
        .order("submitted_at", { ascending: false })
        .limit(limit)) as never,
    );
  },
  async speakingHistory(limit) {
    return check<SpeakingHistoryRow[]>(
      (await client
        .from("speaking_attempts")
        .select(SPEAKING_HISTORY)
        .eq("status", "submitted")
        .order("submitted_at", { ascending: false })
        .limit(limit)) as never,
    );
  },
  async mistakes() {
    return check<MistakeRow[]>(
      (await client
        .from("writing_speaking_mistakes")
        .select(MISTAKE_COLUMNS)
        .order("count", { ascending: false })
        .order("last_seen_at", { ascending: false })) as never,
    );
  },
});
