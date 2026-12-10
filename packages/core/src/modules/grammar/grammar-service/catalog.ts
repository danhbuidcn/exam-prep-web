import { contentDb } from "../../../platform/database/content-client";
import type { UserContext } from "../../../platform/user-context";
import { type GrammarTier } from "../../study";
import { check } from "../../../platform/database/check-result";

export type Tier = { id: string; code: GrammarTier; name_en: string; name_vi: string; band_label: string | null; sort_order: number };
export type Topic = {
  id: string;
  tier_id: string;
  slug: string;
  name_en: string;
  name_vi: string;
  band_chip: string | null;
  skills: string[];
  sort_order: number;
};
export type Lesson = {
  id: string;
  version: number;
  topic_id: string | null;
  tier_id: string | null;
  slug: string;
  name_en: string;
  name_vi: string;
  kind: "lesson" | "set";
  focus: string | null;
  set_lesson_ids: string[];
  status: string;
  sort_order: number;
};
export type ExerciseRow = {
  id: string;
  lesson_id: string;
  sort_order: number;
  type: "recognition" | "fill" | "correct" | "transform";
  prompt: string;
  options: string[] | null;
  answers: string[];
  already_correct: boolean;
  explanation_vi: string | null;
  explanation_en: string | null;
  use_in_check: boolean;
};

export interface Catalog {
  tiers: Tier[];
  topics: Topic[];
  lessons: Lesson[];
  exercises: ExerciseRow[];
  loadedAt: number;
}

export let cache: Catalog | null = null;
export const TTL = 10 * 60 * 1000;

export async function pageAll<T>(table: string, columns: string, order: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const page = check<T[]>(
      (await contentDb()
        .from(table)
        .select(columns)
        .is("archived_at", null)
        .order(order)
        .order("id")
        .range(from, from + 999)) as never,
    );
    out.push(...page);
    if (page.length < 1000) return out;
  }
}

export async function grammarCatalog(): Promise<Catalog> {
  if (cache && Date.now() - cache.loadedAt < TTL) return cache;
  const [tiers, topics, lessons, exercises] = await Promise.all([
    pageAll<Tier>("grammar_tiers", "id, code, name_en, name_vi, band_label, sort_order", "sort_order"),
    pageAll<Topic>("grammar_topics", "id, tier_id, slug, name_en, name_vi, band_chip, skills, sort_order", "sort_order"),
    pageAll<Lesson>(
      "grammar_lessons",
      "id, version, topic_id, tier_id, slug, name_en, name_vi, kind, focus, set_lesson_ids, status, sort_order",
      "sort_order",
    ),
    pageAll<ExerciseRow>(
      "grammar_exercises",
      "id, lesson_id, sort_order, type, prompt, options, answers, already_correct, explanation_vi, explanation_en, use_in_check",
      "sort_order",
    ),
  ]);
  cache = { tiers, topics, lessons, exercises, loadedAt: Date.now() };
  return cache;
}

export function clearGrammarCache() {
  cache = null;
}

export function orderedLessons(c: Catalog): Lesson[] {
  const tierOrder = new Map(c.tiers.map((t) => [t.id, t.sort_order]));
  const topicOf = new Map(c.topics.map((t) => [t.id, t]));
  return c.lessons
    .filter((l) => l.kind === "lesson" && l.status === "ready")
    .sort((a, b) => {
      const ta = topicOf.get(a.topic_id!)!;
      const tb = topicOf.get(b.topic_id!)!;
      return tierOrder.get(ta.tier_id)! - tierOrder.get(tb.tier_id)! || ta.sort_order - tb.sort_order || a.sort_order - b.sort_order;
    });
}

export const practiceOf = (c: Catalog, lessonId: string) =>
  c.exercises.filter((e) => e.lesson_id === lessonId && !e.use_in_check).sort((a, b) => a.sort_order - b.sort_order);

export type Progress = {
  lesson_ref: string;
  current_index: number;
  answers: Record<string, string>;
  correct_count: number;
  completed_at: string | null;
};

export async function myProgress(ctx: UserContext): Promise<Map<string, Progress>> {
  const rows = check<Progress[]>(
    await ctx.db.from("grammar_progress").select("lesson_ref, current_index, answers, correct_count, completed_at"),
  );
  return new Map(rows.map((r) => [r.lesson_ref, r]));
}

export type CheckRow = {
  id: string;
  start_tier: string;
  reached_tier: string | null;
  answers: { exerciseRef: string; choice: number | null; correct: boolean }[];
  finished_at: string | null;
  created_at: string;
};

export async function latestCheck(ctx: UserContext, finishedOnly = false): Promise<CheckRow | null> {
  let q = ctx.db
    .from("grammar_checks")
    .select("id, start_tier, reached_tier, answers, finished_at, created_at")
    .order("created_at", { ascending: false })
    .limit(1);
  if (finishedOnly) q = q.not("finished_at", "is", null);
  return check<CheckRow[]>((await q) as never)[0] ?? null;
}

export function checkResults(c: Catalog, row: CheckRow | null): Map<string, boolean> {
  const out = new Map<string, boolean>();
  if (!row) return out;
  const lessonOf = new Map(c.exercises.filter((e) => e.use_in_check).map((e) => [e.id, e.lesson_id]));
  for (const a of row.answers) {
    const lesson = lessonOf.get(a.exerciseRef);
    if (lesson) out.set(lesson, a.correct);
  }
  return out;
}
