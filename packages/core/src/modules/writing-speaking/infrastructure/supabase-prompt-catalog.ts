import { contentDb } from "../../../platform/database/content-client";
import type { PromptCatalog, PromptSet, SpeakingPrompt, WritingPrompt } from "../domain/prompts";

const TTL = 10 * 60 * 1000;
let cache: (PromptSet & { loadedAt: number }) | null = null;

async function all<T>(table: string): Promise<T[]> {
  const { data, error } = await contentDb().from(table).select("*").is("archived_at", null).order("sort_order").order("id");
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export const supabasePromptCatalog: PromptCatalog = {
  async load() {
    if (cache && Date.now() - cache.loadedAt < TTL) return cache;
    const [writing, speaking] = await Promise.all([all<WritingPrompt>("writing_prompts"), all<SpeakingPrompt>("speaking_prompts")]);
    cache = { writing, speaking, loadedAt: Date.now() };
    return cache;
  },
};

export function clearPromptCache() {
  cache = null;
}
