import { AppError } from "@exam-prep/shared";
import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { DictationAttempt } from "../domain/dictation";
import type { DictationAttempts } from "../domain/dictation-repository";

const ATTEMPT_COLUMNS = "id, item_ref, mode, current_index, results, hints, accuracy, finished_at, created_at";
const utcDay = () => new Date().toISOString().slice(0, 10);

export const supabaseDictationAttempts = (db: DbClient): DictationAttempts => ({
  async deleteOpen(itemRef, mode) {
    check(await db.from("dictation_attempts").delete().eq("item_ref", itemRef).eq("mode", mode).is("finished_at", null));
  },
  async start(userId, item, mode) {
    return check<{ id: string }>(
      await db
        .from("dictation_attempts")
        .insert({ user_id: userId, item_ref: item.id, content_version: item.version, mode, results: [] })
        .select("id")
        .single(),
    );
  },
  async find(attemptId) {
    const row = check<DictationAttempt | null>(
      (await db.from("dictation_attempts").select(ATTEMPT_COLUMNS).eq("id", attemptId).maybeSingle()) as never,
    );
    if (!row) throw new AppError("attempt_not_found");
    return row;
  },
  async findOpen(itemRef, mode) {
    const rows = check<DictationAttempt[]>(
      (await db
        .from("dictation_attempts")
        .select(ATTEMPT_COLUMNS)
        .eq("item_ref", itemRef)
        .eq("mode", mode)
        .is("finished_at", null)
        .order("created_at", { ascending: false })
        .limit(1)) as never,
    );
    return rows[0] ?? null;
  },
  async listNewestFirst() {
    return check<DictationAttempt[]>(
      (await db.from("dictation_attempts").select(ATTEMPT_COLUMNS).order("created_at", { ascending: false })) as never,
    );
  },
  async saveProgress(attemptId, progress) {
    check(await db.from("dictation_attempts").update(progress).eq("id", attemptId));
  },
  async savePosition(attemptId, index) {
    check(await db.from("dictation_attempts").update({ current_index: index }).eq("id", attemptId));
  },
  async addHints(attemptId, index, amount) {
    check(await db.rpc("dictation_add_hint", { p_attempt: attemptId, p_index: index, p_amount: amount }));
  },
  async markSeenToday(userId, attempt, index) {
    const seenOn = utcDay();
    check(
      await db
        .from("dictation_seen")
        .upsert(
          { user_id: userId, item_ref: attempt.item_ref, sentence_index: index, seen_on: seenOn, attempt_id: attempt.id },
          { onConflict: "user_id,item_ref,sentence_index,seen_on", ignoreDuplicates: true },
        ),
    );
    const seen = check<{ attempt_id: string } | null>(
      (await db
        .from("dictation_seen")
        .select("attempt_id")
        .eq("user_id", userId)
        .eq("item_ref", attempt.item_ref)
        .eq("sentence_index", index)
        .eq("seen_on", seenOn)
        .maybeSingle()) as never,
    );
    return seen?.attempt_id === attempt.id;
  },
  async hintsUsedToday(userId, itemRef, index) {
    const day = check<{ hints: number } | null>(
      (await db
        .from("dictation_hint_days")
        .select("hints")
        .eq("user_id", userId)
        .eq("item_ref", itemRef)
        .eq("sentence_index", index)
        .eq("used_on", utcDay())
        .maybeSingle()) as never,
    );
    return day?.hints ?? 0;
  },
});
