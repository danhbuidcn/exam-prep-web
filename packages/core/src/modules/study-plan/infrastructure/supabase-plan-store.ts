import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { DbClient } from "../../../platform/user-context";
import type { ItemRow, PlanRow, PlanStore } from "../domain/plan-repository";
import type { IeltsProfileRow } from "../domain/plan-profile";

const PROGRAM = "ielts";
const UNIQUE_VIOLATION = "23505";
const PLAN_COLUMNS = "id, week_index, week_start, tier, milestone, focus_skill, is_extension";
const ITEM_COLUMNS =
  "id, day, kind, skill, question_type, content_ref, content_parts, content_title, minutes, optional, position, status, done_at";

function rowsOf<T>(result: { data: T[] | null; error: unknown }): T[] {
  if (result.error) throw result.error;
  return result.data ?? [];
}

export const supabasePlanStore = (client: DbClient): PlanStore => ({
  async profileRows(userId) {
    const [profile, settings, ielts] = await Promise.all([
      client.from("profiles").select("display_name, onboarded_at").eq("user_id", userId).single(),
      client.from("user_settings").select("timezone").eq("user_id", userId).single(),
      client.from("ielts_profiles").select("*").eq("user_id", userId).single(),
    ]);
    for (const result of [profile, settings, ielts]) if (result.error) throw result.error;
    return { profile: profile.data!, timezone: settings.data!.timezone, ielts: ielts.data as unknown as IeltsProfileRow };
  },
  async saveProfile(userId, patch) {
    check(await client.from("ielts_profiles").update(patch).eq("user_id", userId).select("user_id"));
  },
  async gradedAttempts(since) {
    let query = client
      .from("attempts")
      .select("id, skill, band, submitted_at, mode")
      .eq("status", "submitted")
      .neq("mode", "diagnostic")
      .not("band", "is", null)
      .in("skill", ["reading", "listening"])
      .order("submitted_at", { ascending: false })
      .limit(500);
    if (since) query = query.gte("submitted_at", since);
    return rowsOf(await query);
  },
  async placementAttempts() {
    return rowsOf(
      await client
        .from("attempts")
        .select("skill, band, submitted_at")
        .eq("mode", "diagnostic")
        .eq("status", "submitted")
        .order("submitted_at", { ascending: false })
        .limit(10),
    );
  },
  async typeStatAttempts(since) {
    let query = client
      .from("attempts")
      .select("test_ref, content_version, skill, parts, answers, elapsed_seconds, submitted_at")
      .eq("status", "submitted")
      .neq("mode", "diagnostic")
      .not("test_ref", "is", null)
      .order("submitted_at", { ascending: false })
      .limit(300);
    if (since) query = query.gte("submitted_at", since);
    return rowsOf(await query) as never;
  },
  async activityRows(from, to) {
    const [xp, words, cards, checks, attempts] = await Promise.all([
      client
        .from("xp_events")
        .select("kind, ref, created_at")
        .gte("created_at", from)
        .lt("created_at", to)
        .in("kind", ["vocab_session", "grammar_correct", "dictation_sentence"]),
      client.from("user_words").select("created_at").gte("created_at", from).lt("created_at", to),
      client.from("srs_cards").select("created_at").gte("created_at", from).lt("created_at", to),
      client.from("grammar_checks").select("finished_at").gte("finished_at", from).lt("finished_at", to),
      client
        .from("attempts")
        .select("id, skill, test_ref, mode, parent_id, submitted_at")
        .eq("status", "submitted")
        .gte("submitted_at", from)
        .lt("submitted_at", to),
    ]);
    return { xp: rowsOf(xp), words: rowsOf(words), cards: rowsOf(cards), checks: rowsOf(checks), attempts: rowsOf(attempts) };
  },
  async examBands(from, to) {
    const parents = rowsOf(
      await client
        .from("attempts")
        .select("id")
        .eq("mode", "exam")
        .is("parent_id", null)
        .eq("status", "submitted")
        .gte("submitted_at", from)
        .lt("submitted_at", to),
    );
    if (!parents.length) return [];
    const children = rowsOf(
      await client
        .from("attempts")
        .select("parent_id, band")
        .in(
          "parent_id",
          parents.map((parent) => parent.id),
        )
        .not("band", "is", null),
    );
    return parents.map((parent) => children.filter((child) => child.parent_id === parent.id).map((child) => Number(child.band)));
  },
  async resumeRow() {
    const rows = rowsOf(
      await client
        .from("attempts")
        .select("id, test_ref, skill, parts, started_at")
        .eq("status", "in_progress")
        .in("mode", ["practice", "drill"])
        .in("skill", ["reading", "listening"])
        .not("test_ref", "is", null)
        .order("started_at", { ascending: false })
        .limit(1),
    );
    return rows[0] ?? null;
  },
  async testTitle(testId) {
    const { data } = await contentDb().from("tests").select("title").eq("id", testId).maybeSingle();
    return (data?.title as string | undefined) ?? null;
  },
  async recentDiagnosticNotes() {
    const rows = rowsOf(
      await client.from("attempts").select("notes").eq("mode", "diagnostic").order("started_at", { ascending: false }).limit(4),
    );
    return rows.map((row) => row.notes);
  },
  async addDiagnostic(userId, attempt) {
    const { error } = await client.from("attempts").insert({
      user_id: userId,
      program: PROGRAM,
      mode: "diagnostic",
      skill: attempt.skill,
      status: "submitted",
      answers: attempt.answers as never,
      started_at: attempt.at,
      submitted_at: attempt.at,
      raw_score: attempt.raw_score,
      max_score: attempt.max_score,
      band: attempt.band,
      notes: attempt.notes,
    });
    if (error) throw error;
  },
  async planOfWeek(weekStart) {
    return check(
      await client.from("plans").select(PLAN_COLUMNS).eq("program", PROGRAM).eq("week_start", weekStart).maybeSingle(),
    ) as PlanRow | null;
  },
  async lastWeekIndex() {
    const rows = check(
      await client.from("plans").select("week_index").eq("program", PROGRAM).order("week_start", { ascending: false }).limit(1),
    ) as { week_index: number }[];
    return rows[0]?.week_index ?? null;
  },
  async createPlan(userId, plan) {
    const inserted = await client
      .from("plans")
      .insert({ user_id: userId, program: PROGRAM, ...plan })
      .select(PLAN_COLUMNS)
      .single();
    if ((inserted.error as { code?: string } | null)?.code === UNIQUE_VIOLATION) return "exists";
    if (inserted.error) throw inserted.error;
    return inserted.data as PlanRow;
  },
  async updatePlan(planId, patch) {
    check(await client.from("plans").update(patch).eq("id", planId).select("id"));
  },
  async pastPlans() {
    return check(await client.from("plans").select("week_index, tier, focus_skill, is_extension").eq("program", PROGRAM)) as never;
  },
  async items(planId) {
    return check(await client.from("plan_items").select(ITEM_COLUMNS).eq("plan_id", planId).order("day").order("position")) as ItemRow[];
  },
  async addItems(userId, planId, tasks) {
    if (!tasks.length) return;
    check(
      await client
        .from("plan_items")
        .insert(
          tasks.map((task) => ({
            user_id: userId,
            plan_id: planId,
            day: task.day,
            kind: task.kind,
            skill: task.skill,
            minutes: task.minutes,
            optional: task.optional,
            position: task.position,
          })),
        )
        .select("id"),
    );
  },
  async dropPendingFrom(planId, day) {
    check(await client.from("plan_items").delete().eq("plan_id", planId).eq("status", "pending").gte("day", day).select("id"));
  },
  async setItemContent(itemId, content) {
    check(await client.from("plan_items").update(content).eq("id", itemId).select("id"));
  },
  async markItemDone(itemId, doneAt) {
    check(
      await client.from("plan_items").update({ status: "done", done_at: doneAt }).eq("id", itemId).eq("status", "pending").select("id"),
    );
  },
  async feedbackOveralls(since) {
    let query = client.from("feedback").select("skill, overall").not("overall", "is", null).limit(2000);
    if (since) query = query.gte("created_at", since);
    return check(await query) as { skill: string; overall: number | null }[];
  },
  async xpEventsSince(since) {
    return check(await client.from("xp_events").select("amount, created_at").gte("created_at", since).limit(20000)) as never;
  },
  async vocabRows(since) {
    let logsQuery = client.from("review_logs").select("card_id, rating").limit(10000);
    if (since) logsQuery = logsQuery.gte("reviewed_at", since);
    const [words, cards, logs] = await Promise.all([
      client.from("user_words").select("kind, content_ref, source").limit(10000),
      client.from("srs_cards").select("id, direction, due").limit(20000),
      logsQuery,
    ]);
    return { words: check(words) as never, cards: check(cards) as never, logs: check(logs) as never };
  },
});
