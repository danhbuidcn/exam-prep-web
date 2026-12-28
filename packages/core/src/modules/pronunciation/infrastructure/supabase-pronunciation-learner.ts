import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { PronProgressRow } from "../domain/path";
import type { MistakeRow } from "../domain/pronunciation-content";
import type { PronunciationAttempts, PronunciationMistakes, PronunciationProgress } from "../domain/pronunciation-repository";
import type { StoredProgress } from "../domain/pronunciation-result";
import type { AttemptRow } from "../domain/pronunciation-types";

const OPEN_MISTAKES_LIMIT = 200;

export const supabasePronunciationProgress = (client: DbClient): PronunciationProgress => ({
  async list(userId) {
    return check<PronProgressRow[]>(
      await client.from("pronunciation_progress").select("step_code, best_percent, last_percent, passed_at").eq("user_id", userId),
    );
  },
  async find(userId, stepCode) {
    return check<StoredProgress | null>(
      await client
        .from("pronunciation_progress")
        .select("best_percent, tries, passed_at")
        .eq("user_id", userId)
        .eq("step_code", stepCode)
        .maybeSingle(),
    );
  },
  async save(userId, step, progress, at) {
    check(
      await client
        .from("pronunciation_progress")
        .upsert(
          { user_id: userId, step_ref: step.id, step_code: step.code, ...progress, updated_at: at },
          { onConflict: "user_id,step_code" },
        ),
    );
  },
});

export const supabasePronunciationMistakes = (client: DbClient): PronunciationMistakes => ({
  async open(userId, unitNo) {
    let query = client
      .from("pronunciation_mistakes")
      .select("item_ref, step_code, unit_no, label, wrong_count, fixed_at")
      .eq("user_id", userId)
      .is("fixed_at", null);
    if (unitNo !== undefined) query = query.eq("unit_no", unitNo);
    return check<MistakeRow[]>(await query.order("last_wrong_at", { ascending: false }).limit(OPEN_MISTAKES_LIMIT));
  },
  async fix(userId, itemRefs, at) {
    check(
      await client
        .from("pronunciation_mistakes")
        .update({ fixed_at: at })
        .eq("user_id", userId)
        .in("item_ref", itemRefs)
        .is("fixed_at", null),
    );
  },
  async record(userId, wrong, at) {
    const old = check<{ item_ref: string; wrong_count: number }[]>(
      await client
        .from("pronunciation_mistakes")
        .select("item_ref, wrong_count")
        .eq("user_id", userId)
        .in(
          "item_ref",
          wrong.map((mistake) => mistake.item_ref),
        ),
    );
    const counts = new Map(old.map((row) => [row.item_ref, row.wrong_count]));
    check(
      await client.from("pronunciation_mistakes").upsert(
        wrong.map((mistake) => ({
          user_id: userId,
          ...mistake,
          wrong_count: (counts.get(mistake.item_ref) ?? 0) + 1,
          last_wrong_at: at,
          fixed_at: null,
        })),
        { onConflict: "user_id,item_ref" },
      ),
    );
  },
});

export const supabasePronunciationAttempts = (client: DbClient): PronunciationAttempts => ({
  async deleteOpen(userId, stepCode) {
    check(await client.from("pronunciation_attempts").delete().eq("user_id", userId).eq("step_code", stepCode).is("finished_at", null));
  },
  async create(userId, step, itemRefs) {
    return check<{ id: string }>(
      await client
        .from("pronunciation_attempts")
        .insert({ user_id: userId, step_ref: step.id, step_code: step.code, content_version: step.version, item_refs: itemRefs })
        .select("id")
        .single(),
    );
  },
  async find(id) {
    return check<AttemptRow | null>(
      await client
        .from("pronunciation_attempts")
        .select("id, step_ref, step_code, item_refs, answers, percent, passed, finished_at")
        .eq("id", id)
        .maybeSingle(),
    );
  },
  async findLastFinished(userId, stepCode) {
    return check<AttemptRow | null>(
      await client
        .from("pronunciation_attempts")
        .select("id, step_ref, step_code, item_refs, answers, percent, passed, finished_at")
        .eq("user_id", userId)
        .eq("step_code", stepCode)
        .not("finished_at", "is", null)
        .order("finished_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    );
  },
  async saveAnswers(id, answers) {
    check(await client.from("pronunciation_attempts").update({ answers }).eq("id", id));
  },
  async finish(id, result, at) {
    check(
      await client
        .from("pronunciation_attempts")
        .update({ ...result, finished_at: at })
        .eq("id", id),
    );
  },
});
