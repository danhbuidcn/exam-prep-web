import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { ItemRow, PlanRow, PlanStore } from "../domain/plan-repository";

const PROGRAM = "ielts";
const UNIQUE_VIOLATION = "23505";
const PLAN_COLUMNS = "id, week_index, week_start, tier, milestone, focus_skill, is_extension";
const ITEM_COLUMNS =
  "id, day, kind, skill, question_type, content_ref, content_parts, content_title, minutes, optional, position, status, done_at";

export type PlanRowsKey =
  | "planOfWeek"
  | "lastWeekIndex"
  | "createPlan"
  | "updatePlan"
  | "pastPlans"
  | "items"
  | "addItems"
  | "dropPendingFrom"
  | "setItemContent"
  | "markItemDone";

export const supabasePlanRows = (client: DbClient): Pick<PlanStore, PlanRowsKey> => ({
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
});
