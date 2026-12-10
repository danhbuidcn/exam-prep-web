import type { DbClient } from "../../../platform/user-context";
import type { AttemptRow, HistoryItem, ProgressRow } from "../domain/attempt";
import type { SubmittedRow } from "../domain/error-log";
import type { ExamParent } from "../domain/exam";
import type { AttemptRepository, ExamRepository } from "../domain/mock-test-repository";

const HISTORY_COLUMNS =
  "id, test_ref, mode, skill, parts, submitted_at, elapsed_seconds, raw_score, max_score, band, band_is_floor, band_pending";

function rowsOf<T>({ data, error }: { data: unknown; error: unknown }): T {
  if (error) throw error;
  return data as T;
}

export const supabaseAttempts = (client: DbClient): AttemptRepository => ({
  async findOpen(testId, mode) {
    return rowsOf<AttemptRow | null>(
      await client.from("attempts").select("*").eq("test_ref", testId).eq("mode", mode).eq("status", "in_progress").maybeSingle(),
    );
  },
  async create(userId, attempt) {
    return rowsOf<AttemptRow>(
      await client
        .from("attempts")
        .insert({ user_id: userId, ...attempt })
        .select("*")
        .single(),
    );
  },
  async find(id) {
    return rowsOf<AttemptRow | null>(await client.from("attempts").select("*").eq("id", id).maybeSingle());
  },
  async saveOpenProgress(id, answers, elapsedSeconds) {
    const rows = rowsOf<{ id: string }[] | null>(
      await client
        .from("attempts")
        .update({ answers: answers as never, elapsed_seconds: elapsedSeconds })
        .eq("id", id)
        .eq("status", "in_progress")
        .select("id"),
    );
    return Boolean(rows?.length);
  },
  async discardOpen(id) {
    const rows = rowsOf<{ id: string }[] | null>(
      await client.from("attempts").delete().eq("id", id).eq("status", "in_progress").select("id"),
    );
    return Boolean(rows?.length);
  },
  async countSubmittedSince(testId, since, exceptId) {
    const { count, error } = await client
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .eq("test_ref", testId)
      .eq("status", "submitted")
      .gte("submitted_at", since.toISOString())
      .neq("id", exceptId);
    if (error) throw error;
    return count ?? 0;
  },
  async submitOpen(id, submitted) {
    const rows = rowsOf<{ id: string }[] | null>(
      await client
        .from("attempts")
        .update({ status: "submitted", ...submitted, answers: submitted.answers as never })
        .eq("id", id)
        .eq("status", "in_progress")
        .select("id"),
    );
    return Boolean(rows?.length);
  },
  async setAnswers(id, answers) {
    const { error } = await client
      .from("attempts")
      .update({ answers: answers as never })
      .eq("id", id);
    if (error) throw error;
  },
  async progressRows(testIds) {
    return (
      rowsOf<ProgressRow[] | null>(
        await client.from("attempts").select("id, test_ref, mode, status, parts, answers").in("test_ref", testIds),
      ) ?? []
    );
  },
  async history(limit) {
    return (
      rowsOf<Omit<HistoryItem, "title">[] | null>(
        await client
          .from("attempts")
          .select(HISTORY_COLUMNS)
          .eq("status", "submitted")
          .order("submitted_at", { ascending: false })
          .limit(limit),
      ) ?? []
    );
  },
  async submittedSince(since) {
    return (
      rowsOf<SubmittedRow[] | null>(
        await client
          .from("attempts")
          .select("id, test_ref, content_version, skill, answers, parts, submitted_at")
          .eq("status", "submitted")
          .gte("submitted_at", since.toISOString())
          .order("submitted_at", { ascending: false }),
      ) ?? []
    );
  },
});

export const supabaseExams = (client: DbClient): ExamRepository => ({
  async findOpenParent() {
    return rowsOf<ExamParent | null>(
      await client
        .from("attempts")
        .select("*")
        .eq("mode", "exam")
        .eq("status", "in_progress")
        .is("parent_id", null)
        .is("test_ref", null)
        .maybeSingle(),
    );
  },
  async createParent(userId, sections, meta) {
    return rowsOf<ExamParent>(
      await client
        .from("attempts")
        .insert({
          user_id: userId,
          program: "ielts",
          mode: "exam",
          sections: [...sections],
          current_section: 0,
          notes: JSON.stringify(meta),
        })
        .select("*")
        .single(),
    );
  },
  async children(parentId) {
    return rowsOf<AttemptRow[] | null>(await client.from("attempts").select("*").eq("parent_id", parentId).order("started_at")) ?? [];
  },
  async submittedExamRefs(filter) {
    let query = client.from("attempts").select("test_ref").eq("mode", "exam").eq("status", "submitted");
    if (filter.skill) query = query.eq("skill", filter.skill);
    if (filter.testIds) query = query.in("test_ref", filter.testIds);
    const rows = rowsOf<{ test_ref: string | null }[] | null>(await query) ?? [];
    return rows.map((row) => row.test_ref).filter((ref): ref is string => Boolean(ref));
  },
  async moveTo(parentId, section, finishedAt) {
    const { error } = await client
      .from("attempts")
      .update(finishedAt ? { status: "submitted", submitted_at: finishedAt, current_section: section } : { current_section: section })
      .eq("id", parentId);
    if (error) throw error;
  },
});
