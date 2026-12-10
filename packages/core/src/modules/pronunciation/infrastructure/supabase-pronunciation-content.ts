import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import { buildContent, type Content } from "../domain/pronunciation-content";
import type { PronunciationContent } from "../domain/pronunciation-repository";
import type { ItemRow, StepRow, UnitRow } from "../domain/pronunciation-types";

const CACHE_MS = 5 * 60_000;
const ITEM_LIMIT = 5000;

let cache: { at: number; content: Content } | null = null;

export function clearPronunciationCache() {
  cache = null;
}

async function loadContent(): Promise<Content> {
  const db = contentDb();
  const [units, steps, items] = await Promise.all([
    db
      .from("pronunciation_units")
      .select("id, unit_no, name_vi, name_en")
      .is("archived_at", null)
      .order("unit_no")
      .then((result) => check<UnitRow[]>(result)),
    db
      .from("pronunciation_steps")
      .select("id, version, unit_no, step_no, code, kind, title_vi, title_en, minutes, cards, item_types, item_count")
      .is("archived_at", null)
      .then((result) => check<StepRow[]>(result)),
    db
      .from("pronunciation_items")
      .select("id, step_id, step_code, position, type, body, audio_path")
      .is("archived_at", null)
      .order("position")
      .limit(ITEM_LIMIT)
      .then((result) => check<ItemRow[]>(result)),
  ]);
  return buildContent(units, steps, items);
}

export const supabasePronunciationContent = (): PronunciationContent => ({
  async content() {
    if (cache && Date.now() - cache.at < CACHE_MS) return cache.content;
    cache = { at: Date.now(), content: await loadContent() };
    return cache.content;
  },
  audioUrl(path) {
    return path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null;
  },
});
