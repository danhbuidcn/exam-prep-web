import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type {
  AnswerRow,
  ImpromptuHistoryRow,
  SpeakingAttemptRow,
  SpeakingFeedbackRow,
  SpeakingStore,
  TestAttemptSummary,
} from "../domain/speaking-attempt";

const ATTEMPT_COLUMNS = "id, kind, test_ref, prompt_ref, topic, parts, status, submitted_at, ai_job_id, created_at";
const ANSWER_COLUMNS = "id, part, answer_index, question, audio_path, duration_ms, status, transcript, words, metrics";
const ANSWER_KEY = { onConflict: "attempt_id,answer_index" };

export const supabaseSpeaking = (client: DbClient): SpeakingStore => ({
  async findAttempt(id) {
    return check<SpeakingAttemptRow | null>(
      (await client.from("speaking_attempts").select(ATTEMPT_COLUMNS).eq("id", id).maybeSingle()) as never,
    );
  },
  async answers(attemptId) {
    return check<AnswerRow[]>(
      (await client.from("speaking_submissions").select(ANSWER_COLUMNS).eq("attempt_id", attemptId).order("answer_index")) as never,
    );
  },
  async testAttempts() {
    return check<TestAttemptSummary[]>(
      (await client
        .from("speaking_attempts")
        .select("id, test_ref, status, parts")
        .eq("kind", "test")
        .order("created_at", { ascending: false })) as never,
    );
  },
  async answeredAttemptIds(attemptIds) {
    if (!attemptIds.length) return [];
    const rows = check<{ attempt_id: string }[]>(
      (await client.from("speaking_submissions").select("attempt_id").in("attempt_id", attemptIds)) as never,
    );
    return rows.map((row) => row.attempt_id);
  },
  async latestRecording(testRef) {
    const rows = check<Pick<SpeakingAttemptRow, "id" | "parts">[]>(
      (await client
        .from("speaking_attempts")
        .select("id, parts")
        .eq("kind", "test")
        .eq("test_ref", testRef)
        .eq("status", "recording")
        .order("created_at", { ascending: false })
        .limit(1)) as never,
    );
    return rows[0] ?? null;
  },
  async createAttempt(userId, row) {
    return check<{ id: string }>(
      (await client
        .from("speaking_attempts")
        .insert({ ...row, user_id: userId })
        .select("id")
        .single()) as never,
    ).id;
  },
  async recentImpromptuPrompts(limit) {
    const rows = check<{ prompt_ref: string | null }[]>(
      (await client
        .from("speaking_attempts")
        .select("prompt_ref")
        .eq("kind", "impromptu")
        .order("created_at", { ascending: false })
        .limit(limit)) as never,
    );
    return rows.map((row) => row.prompt_ref);
  },
  async impromptuHistory(limit) {
    return check<ImpromptuHistoryRow[]>(
      (await client
        .from("speaking_attempts")
        .select(`${ATTEMPT_COLUMNS}, feedback(overall)`)
        .eq("kind", "impromptu")
        .order("created_at", { ascending: false })
        .limit(limit)) as never,
    );
  },
  async upsertAnswer(userId, row) {
    check(await client.from("speaking_submissions").upsert({ ...row, user_id: userId } as never, ANSWER_KEY));
  },
  async insertAnswers(userId, rows) {
    check(await client.from("speaking_submissions").insert(rows.map((row) => ({ ...row, user_id: userId })) as never));
  },
  async updateAttempt(id, patch) {
    check(await client.from("speaking_attempts").update(patch).eq("id", id));
  },
  async updateAnswer(id, patch) {
    check(
      await client
        .from("speaking_submissions")
        .update(patch as never)
        .eq("id", id),
    );
  },
  async feedbackOf(attemptId) {
    return check<SpeakingFeedbackRow | null>(
      (await client.from("feedback").select("id, overall, result").eq("attempt_id", attemptId).maybeSingle()) as never,
    );
  },
  async audioPathOf(attemptId, index) {
    const row = check<{ audio_path: string | null } | null>(
      (await client
        .from("speaking_submissions")
        .select("audio_path")
        .eq("attempt_id", attemptId)
        .eq("answer_index", index)
        .maybeSingle()) as never,
    );
    return row?.audio_path ?? null;
  },
});
