import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { ShortWritingRow, ShortWritingStore } from "../domain/ws-repository";

const COLUMNS = "id, mode, unit, variant, text, word_count, status, saved_at, submitted_at, ai_job_id, score, result";

export const supabaseShortWriting = (client: DbClient): ShortWritingStore => ({
  async find(id) {
    return check<ShortWritingRow | null>((await client.from("short_writing_attempts").select(COLUMNS).eq("id", id).maybeSingle()) as never);
  },
  async ofUnit(unit) {
    return check<Pick<ShortWritingRow, "id" | "status">[]>(
      (await client
        .from("short_writing_attempts")
        .select("id, status")
        .eq("unit", unit)
        .order("created_at", { ascending: false })) as never,
    );
  },
  async remove(id) {
    check(await client.from("short_writing_attempts").delete().eq("id", id));
  },
  async create(userId, row) {
    return check<ShortWritingRow>(
      await client
        .from("short_writing_attempts")
        .insert({ user_id: userId, ...row })
        .select(COLUMNS)
        .single(),
    );
  },
  async update(id, patch) {
    check(
      await client
        .from("short_writing_attempts")
        .update(patch as never)
        .eq("id", id),
    );
  },
  async finishGrading(id, patch) {
    check(
      await client
        .from("short_writing_attempts")
        .update(patch as never)
        .eq("id", id)
        .eq("status", "grading"),
    );
  },
});
