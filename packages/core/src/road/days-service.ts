// Q11: reads and saves the 0 -> 7.0 road by day (today's plan, the 52 weeks, finishing an item).
import { ConflictError, NotFoundError } from "../errors";
import { localDay } from "../progress/streak";
import { readPlanProfile } from "../plan/data";
import type { PlanKind } from "../plan/week-template";
import type { UserContext } from "../user-context";
import { MAIN_QUESTION_TYPES } from "./curriculum";
import { roadMap, type RoadMapData } from "./day-map";
import { curriculum, currentDay, dayItemKey, parseDayItemKey, roadDays, startDayForBand, todayPlan, type DoneOn, type RoadDays, type TodayPlan } from "./days";
import { resolveRoadTargets, withRoad, type TargetRequest } from "./hrefs";

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

type DayState = { startDay: number; today: string; doneOn: DoneOn; doneDays: Set<string>; band: number | null; timezone: string; module: "academic" | "general"; surveyed: boolean };

async function loadDays(ctx: UserContext): Promise<DayState> {
  const profile = await readPlanProfile(ctx);
  const rows = check<{ item_key: string; done_at: string }[]>(
    (await ctx.db.from("road_item_progress").select("item_key, done_at").eq("program", "ielts").like("item_key", "d%")) as never,
  ).filter((r) => parseDayItemKey(r.item_key));
  const doneOn = new Map(rows.map((r) => [r.item_key, localDay(new Date(r.done_at), profile.timezone)]));
  // A milestone check day is done once that milestone's check was passed (the check is graded on the milestone page).
  const passed = check<{ milestone: number; created_at: string }[]>(
    (await ctx.db.from("road_milestone_checks").select("milestone, created_at").eq("program", "ielts").eq("passed", true)) as never,
  );
  for (const day of curriculum.days) {
    day.items.forEach((item, i) => {
      const m = item.kind === "milestone_check" ? Number(String(item.ref).split(":")[1]) : 0;
      const row = passed.find((p) => p.milestone === m);
      if (row) doneOn.set(dayItemKey(day.day, i), localDay(new Date(row.created_at), profile.timezone));
    });
  }
  let startDay = profile.roadStartDay;
  // The survey band decides the first day once; it is kept so the road does not jump when the survey changes later.
  if (!startDay) {
    startDay = startDayForBand(profile.currentBand);
    if (profile.currentBand != null) check(await ctx.db.from("ielts_profiles").update({ road_start_day: startDay }).eq("user_id", ctx.userId).select("user_id"));
  }
  return { startDay, today: localDay(new Date(), profile.timezone), doneOn, doneDays: new Set(doneOn.values()), band: profile.currentBand, timezone: profile.timezone, module: profile.module, surveyed: profile.currentBand != null };
}

/** Where each kind of day item goes; reading, listening, writing, speaking, dictation and checks pick a test like the weekly plan does. */
const PLAN_KIND: Partial<Record<string, PlanKind>> = {
  vocab_review: "vocab_review", reading: "reading", listening: "listening", speaking: "speaking", speaking_p1: "speaking", writing_task1: "writing_t1", writing_task2: "writing_t2",
  dictation: "dictation", weekly_check: "weekly_check", grammar_check: "grammar_check", writing_sentence: "writing_sentence", writing_paragraph: "writing_paragraph",
};
const FIXED: Partial<Record<string, string>> = {
  mistake_log: "/ielts/error-log",
  shadowing: "/ielts/shadowing",
  foundation_check: "/ielts/mock-tests",
  listening_graded: "/ielts/mock-tests?skill=listening",
  reading_graded: "/ielts/mock-tests?skill=reading",
  question_type_lesson: "/ielts/lessons",
  writing_rewrite: "/ielts/writing/short?mode=sentence",
};

/** Direct links from the item's `ref`; null → resolved by the weekly-plan targets. */
export function directHref(kind: string, ref: string | string[]): string | null {
  const first = [ref].flat()[0] ?? "";
  if (kind === "pronunciation" && first.startsWith("pron:")) return `/ielts/pronunciation/step/${first.slice(5)}`;
  if (kind === "grammar" && first.startsWith("grammar:")) {
    const [path, lesson] = first.slice(8).split("#");
    const topic = path.split("/")[1];
    return topic && lesson ? `/ielts/grammar/${topic}/${lesson}/practice` : topic ? `/ielts/grammar/${topic}` : "/ielts/grammar";
  }
  if (kind === "vocab_new" && first.startsWith("group:")) return `/ielts/vocab/group/${first.slice(6)}`;
  if (kind === "milestone_check") return `/ielts/plan/milestone/${first.split(":")[1] ?? 1}`;
  return FIXED[kind] ?? null;
}

async function withHrefs(ctx: UserContext, plan: TodayPlan, state: DayState): Promise<TodayPlan> {
  if (plan.finished) return plan;
  const requests: TargetRequest[] = [];
  for (const item of plan.items) {
    const kind = PLAN_KIND[item.kind];
    if (!kind || directHref(item.kind, item.ref)) continue;
    const slug = typeof item.ref === "string" && item.ref.startsWith("qtype:") ? item.ref.slice(6) : null;
    requests.push({ key: item.key, kind, skill: null, minutes: item.minutes, unit: plan.unit ?? 1, questionType: slug && MAIN_QUESTION_TYPES.some((q) => q.slug === slug) ? slug : null });
  }
  const bands = { r: state.band ?? 5, l: state.band ?? 5, w: state.band ?? 5, s: state.band ?? 5 };
  const targets = requests.length ? await resolveRoadTargets(ctx, requests, { today: state.today, module: state.module, bands }) : new Map();
  return {
    ...plan,
    items: plan.items.map((item) => {
      const href = directHref(item.kind, item.ref) ?? targets.get(item.key)?.href ?? "/ielts/vocab";
      return { ...item, href: withRoad(href, item.key) };
    }),
  };
}

export type TodayView = TodayPlan & { surveyed: boolean; band: number | null };

export async function readRoadToday(ctx: UserContext): Promise<TodayView> {
  const state = await loadDays(ctx);
  const plan = todayPlan({ startDay: state.startDay, doneOn: state.doneOn, today: state.today, doneDays: state.doneDays });
  return { ...(await withHrefs(ctx, plan, state)), surveyed: state.surveyed, band: state.band };
}

export async function readRoadDays(ctx: UserContext): Promise<RoadDays> {
  const state = await loadDays(ctx);
  return roadDays({ startDay: state.startDay, doneOn: state.doneOn, today: state.today });
}

/** Q20b: the road map; `unit` picks the unit whose days are drawn (default: the current one). */
export async function readRoadMap(ctx: UserContext, unit: number | null): Promise<RoadMapData> {
  const state = await loadDays(ctx);
  return roadMap({ startDay: state.startDay, doneOn: state.doneOn, today: state.today, doneDays: state.doneDays, unit });
}

export type DayDoneResult = { key: string; day: number; alreadyDone: boolean; reached: boolean; allDone: boolean; firstToday: boolean; streak: number };

/** Saves one finished item of the current day (called by the result screen of a take screen opened with `?from=road&node=d{day}i{n}`). */
export async function markDayItemDone(ctx: UserContext, key: string): Promise<DayDoneResult> {
  const parsed = parseDayItemKey(key);
  const spec = parsed && curriculum.days[parsed.day - 1];
  if (!parsed || !spec || !spec.items[parsed.index]) throw new NotFoundError("Item not found");
  const state = await loadDays(ctx);
  const current = currentDay(state.startDay, state.doneOn, state.today);
  if (parsed.day !== current) throw new ConflictError("This day is not open");
  const item = spec.items[parsed.index];
  if (item.kind === "milestone_check") throw new ConflictError("Milestone checks are finished by the check");
  const alreadyDone = state.doneOn.has(key);
  const firstToday = !alreadyDone && ![...state.doneOn.values()].includes(state.today);
  if (!alreadyDone) {
    check(
      await ctx.db
        .from("road_item_progress")
        .upsert({ user_id: ctx.userId, program: "ielts", item_key: key, kind: item.kind }, { onConflict: "user_id,program,item_key", ignoreDuplicates: true })
        .select("id"),
    );
  }
  const doneOn = new Map(state.doneOn).set(key, state.doneOn.get(key) ?? state.today);
  const after = todayPlan({ startDay: state.startDay, doneOn, today: state.today, doneDays: new Set(doneOn.values()) });
  return { key, day: parsed.day, alreadyDone, reached: after.reached, allDone: after.allDone, firstToday, streak: after.streak };
}
