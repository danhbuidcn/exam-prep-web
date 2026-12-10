import { AppError } from "@exam-prep/shared";
import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { DbClient } from "../../../platform/user-context";
import type { CheckRow, DoneRow, RoadRepository, RoadWordContent, UnitExamRow } from "../domain/road-repository";

const PROGRAM = "ielts";
const UNIQUE_VIOLATION = "23505";
const WORD_BATCH = 100;
const CHECK_COLUMNS =
  "milestone, attempt, passed, target, overall, bands, words, words_needed, low_skills, focus_skills, words_missing, created_at";

export const supabaseRoadRepository = (client: DbClient): RoadRepository => ({
  async doneItems() {
    return check<DoneRow[]>((await client.from("road_item_progress").select("item_key, done_at").eq("program", PROGRAM)) as never);
  },
  async doneDayItems() {
    return check<DoneRow[]>(
      (await client.from("road_item_progress").select("item_key, done_at").eq("program", PROGRAM).like("item_key", "d%")) as never,
    );
  },
  async markDone(userId, key, kind) {
    check(
      await client
        .from("road_item_progress")
        .upsert(
          { user_id: userId, program: PROGRAM, item_key: key, kind },
          { onConflict: "user_id,program,item_key", ignoreDuplicates: true },
        )
        .select("id"),
    );
  },
  async checks() {
    return check<CheckRow[]>((await client.from("road_milestone_checks").select(CHECK_COLUMNS).eq("program", PROGRAM)) as never);
  },
  async passedMilestones() {
    return check<{ milestone: number; created_at: string }[]>(
      (await client.from("road_milestone_checks").select("milestone, created_at").eq("program", PROGRAM).eq("passed", true)) as never,
    );
  },
  async addCheck(userId, row) {
    const inserted = await client
      .from("road_milestone_checks")
      .insert({ user_id: userId, program: PROGRAM, ...row })
      .select(CHECK_COLUMNS)
      .single();
    if ((inserted.error as { code?: string } | null)?.code === UNIQUE_VIOLATION) throw new AppError("check_already_graded");
    return check<CheckRow>(inserted as never);
  },
  async passedUnitExams() {
    return check<{ unit: number; finished_at: string }[]>(
      (await client.from("road_unit_exams").select("unit, finished_at").eq("program", PROGRAM).eq("passed", true)) as never,
    );
  },
  async passedPronSteps() {
    return check<{ step_code: string; passed_at: string }[]>(
      (await client.from("pronunciation_progress").select("step_code, passed_at").not("passed_at", "is", null)) as never,
    );
  },
  async saveStartUnit(userId, unit) {
    check(await client.from("ielts_profiles").update({ road_start_unit: unit }).eq("user_id", userId).select("user_id"));
  },
  async saveStartDay(userId, day) {
    check(await client.from("ielts_profiles").update({ road_start_day: day }).eq("user_id", userId).select("user_id"));
  },
  async learnedWords() {
    return Number(check<number>(await client.rpc("learned_word_count")) ?? 0);
  },
  async examSubmittedSince(since) {
    const rows = check<{ id: string }[]>(
      await client
        .from("attempts")
        .select("id")
        .eq("mode", "exam")
        .eq("status", "submitted")
        .is("parent_id", null)
        .gte("submitted_at", since)
        .limit(1),
    );
    return rows.length > 0;
  },
  async createUnitExam(userId, unit, questions) {
    return check<{ id: string }>(
      (await client
        .from("road_unit_exams")
        .insert({ user_id: userId, program: PROGRAM, unit, questions: questions as never, total: questions.length })
        .select("id")
        .single()) as never,
    );
  },
  async findUnitExam(id) {
    return check<UnitExamRow | null>(
      (await client.from("road_unit_exams").select("unit, questions, finished_at").eq("id", id).maybeSingle()) as never,
    );
  },
  async gradeUnitExam(id, grade, at) {
    const saved = check<{ id: string }[]>(
      (await client
        .from("road_unit_exams")
        .update({ ...grade, finished_at: at })
        .eq("id", id)
        .is("finished_at", null)
        .select("id")) as never,
    );
    return saved.length > 0;
  },
});

export const supabaseRoadWords = (): RoadWordContent => ({
  async groupWordIds(slugs) {
    const groups = check<{ word_ids: string[] }[]>(
      (await contentDb().from("word_groups").select("word_ids").eq("program", PROGRAM).is("archived_at", null).in("slug", slugs)) as never,
    );
    return groups.flatMap((group) => group.word_ids);
  },
  async words(ids) {
    const rows: { id: string; lemma: string; meaning_vi: string | null }[] = [];
    for (let at = 0; at < ids.length; at += WORD_BATCH) {
      rows.push(
        ...check<typeof rows>(
          (await contentDb()
            .from("words")
            .select("id, lemma, meaning_vi")
            .in("id", ids.slice(at, at + WORD_BATCH))
            .is("archived_at", null)) as never,
        ),
      );
    }
    return rows;
  },
});
