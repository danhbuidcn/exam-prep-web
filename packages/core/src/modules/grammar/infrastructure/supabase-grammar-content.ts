import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { Catalog, ExerciseRow, Lesson, LessonText, Tier, Topic } from "../domain/grammar-catalog";
import type { GrammarContent } from "../domain/grammar-repository";

const PAGE = 1000;
const TTL = 10 * 60 * 1000;

let cache: { catalog: Catalog; loadedAt: number } | null = null;

async function pageAll<T>(table: string, columns: string, order: string): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const page = check<T[]>(
      (await contentDb()
        .from(table)
        .select(columns)
        .is("archived_at", null)
        .order(order)
        .order("id")
        .range(from, from + PAGE - 1)) as never,
    );
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

async function loadCatalog(): Promise<Catalog> {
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
  return { tiers, topics, lessons, exercises };
}

export function clearGrammarCache() {
  cache = null;
}

export const supabaseGrammarContent = (): GrammarContent => ({
  async catalog() {
    if (cache && Date.now() - cache.loadedAt < TTL) return cache.catalog;
    cache = { catalog: await loadCatalog(), loadedAt: Date.now() };
    return cache.catalog;
  },
  async lessonText(id, version) {
    return check<LessonText>(
      await contentDb()
        .from("grammar_lessons")
        .select("content_vi, content_en, high_band_examples")
        .eq("id", id)
        .eq("version", version)
        .single(),
    );
  },
});
