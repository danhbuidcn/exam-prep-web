import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { CheckRow, LessonProgress } from "../domain/grammar-catalog";
import type {
  ExplainLang,
  GrammarCheckRepository,
  GrammarLearner,
  GrammarMistakeRepository,
  GrammarProgressRepository,
  OpenMistake,
} from "../domain/grammar-repository";

const CHECK_COLUMNS = "id, start_tier, reached_tier, answers, finished_at, created_at";

export const supabaseGrammarProgress = (client: DbClient): GrammarProgressRepository => ({
  async byLesson() {
    const rows = check<LessonProgress[]>(
      await client.from("grammar_progress").select("lesson_ref, current_index, answers, correct_count, completed_at"),
    );
    return new Map(rows.map((row) => [row.lesson_ref, row]));
  },
  async save(userId, update) {
    check(
      await client.from("grammar_progress").upsert(
        {
          user_id: userId,
          lesson_ref: update.lessonRef,
          content_version: update.contentVersion,
          answers: update.answers,
          correct_count: update.correctCount,
          current_index: update.currentIndex,
          completed_at: update.completedAt,
        },
        { onConflict: "user_id,lesson_ref" },
      ),
    );
  },
  async reset(lessonRef) {
    check(await client.from("grammar_progress").delete().eq("lesson_ref", lessonRef));
  },
});

export const supabaseGrammarMistakes = (client: DbClient): GrammarMistakeRepository => ({
  async listOpen() {
    return check<OpenMistake[]>(
      await client
        .from("grammar_mistakes")
        .select("exercise_ref, lesson_ref, user_answer, wrong_count, created_at")
        .is("resolved_at", null)
        .order("created_at", { ascending: false }),
    );
  },
  async countOpen() {
    return check<{ id: string }[]>(await client.from("grammar_mistakes").select("id").is("resolved_at", null)).length;
  },
  async recordWrong(userId, exercise, shown) {
    const old = check<{ id: string; wrong_count: number } | null>(
      await client.from("grammar_mistakes").select("id, wrong_count").eq("exercise_ref", exercise.id).maybeSingle(),
    );
    if (old) {
      check(
        await client
          .from("grammar_mistakes")
          .update({ user_answer: shown, wrong_count: old.wrong_count + 1, resolved_at: null })
          .eq("id", old.id),
      );
      return;
    }
    check(
      await client
        .from("grammar_mistakes")
        .insert({ user_id: userId, exercise_ref: exercise.id, lesson_ref: exercise.lessonId, user_answer: shown }),
    );
  },
  async resolve(exerciseRef, at) {
    check(await client.from("grammar_mistakes").update({ resolved_at: at.toISOString() }).eq("exercise_ref", exerciseRef));
  },
});

export const supabaseGrammarChecks = (client: DbClient): GrammarCheckRepository => ({
  async latest(finishedOnly) {
    let query = client.from("grammar_checks").select(CHECK_COLUMNS).order("created_at", { ascending: false }).limit(1);
    if (finishedOnly) query = query.not("finished_at", "is", null);
    return check<CheckRow[]>((await query) as never)[0] ?? null;
  },
  async find(id) {
    return check<CheckRow | null>((await client.from("grammar_checks").select(CHECK_COLUMNS).eq("id", id).maybeSingle()) as never);
  },
  async create(userId, tier) {
    return check<CheckRow>(
      (await client
        .from("grammar_checks")
        .insert({ user_id: userId, start_tier: tier, reached_tier: tier, answers: [] })
        .select(CHECK_COLUMNS)
        .single()) as never,
    );
  },
  async update(id, patch) {
    check(await client.from("grammar_checks").update(patch).eq("id", id));
  },
});

export const supabaseGrammarLearner = (client: DbClient): GrammarLearner => ({
  async explainLang(userId) {
    const row = check<{ grammar_explain_lang: ExplainLang }>(
      await client.from("user_settings").select("grammar_explain_lang").eq("user_id", userId).single(),
    );
    return row.grammar_explain_lang;
  },
  async setExplainLang(userId, lang) {
    check(await client.from("user_settings").update({ grammar_explain_lang: lang }).eq("user_id", userId));
  },
  async currentBand(userId) {
    const row = check<{ current_band: number | null } | null>(
      await client.from("ielts_profiles").select("current_band").eq("user_id", userId).maybeSingle(),
    );
    return row?.current_band ?? null;
  },
});
