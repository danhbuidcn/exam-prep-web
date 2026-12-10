import { contentDb } from "../../../platform/database/content-client";
import { check } from "../../../platform/database/check-result";
import type { UserContext } from "../../../platform/user-context";
import { pageAll } from "../vocab-service/index";
import { wordForms, type GroupType, type WordEntry } from "../word-entry";
import type { GroupWord } from "./types";

export type GroupRow = {
  id: string;
  slug: string;
  type: GroupType | null;
  cefr: string;
  topic: string;
  title_en: string;
  title_vi: string;
  sort_order: number;
  word_ids: string[];
  minutes: number | null;
  root_slug: string | null;
  root_part: string | null;
};
export type ProgressRow = { group_slug: string; first_try_correct: number; questions: number; words: number };

const GROUP_LIST_COLUMNS = "id, slug, type, cefr, topic, title_en, title_vi, sort_order, word_ids, minutes, root_slug, root_part";
export const accuracyOf = (p: ProgressRow | undefined) =>
  p && p.questions > 0 ? Math.round((p.first_try_correct / p.questions) * 100) : null;

export async function readGroupRows(): Promise<GroupRow[]> {
  return pageAll<GroupRow>((from, to) =>
    contentDb()
      .from("word_groups")
      .select(GROUP_LIST_COLUMNS)
      .eq("program", "ielts")
      .is("archived_at", null)
      .order("sort_order")
      .order("slug")
      .range(from, to),
  );
}

export async function readProgress(ctx: UserContext): Promise<Map<string, ProgressRow>> {
  const rows = await pageAll<ProgressRow>((from, to) =>
    ctx.db
      .from("user_group_progress")
      .select("group_slug, first_try_correct, questions, words")
      .eq("program", "ielts")
      .order("group_slug")
      .range(from, to),
  );
  return new Map(rows.map((r) => [r.group_slug, r]));
}

export function nextGroupOf<T extends { slug: string }>(ordered: T[], done: Set<string>): T | null {
  return ordered.find((g) => !done.has(g.slug)) ?? null;
}

export type WordRow = {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  ipa_uk: string | null;
  ipa_us: string | null;
  entry: WordEntry | null;
};
export const ENTRY_COLUMNS = "id, lemma, pos, cefr, ipa_uk, ipa_us, entry";

export function toGroupWord(r: WordRow): GroupWord {
  const entry = r.entry as WordEntry;
  return {
    id: r.id,
    lemma: r.lemma,
    pos: r.pos,
    cefr: r.cefr,
    ipaUk: entry.ipa_uk ?? r.ipa_uk,
    ipaUs: entry.ipa_us ?? r.ipa_us,
    forms: wordForms(r.lemma, r.pos, entry.forms ?? []),
    entry,
  };
}

export async function entriesByIds(ids: string[]): Promise<Map<string, GroupWord>> {
  const out = new Map<string, GroupWord>();
  for (let i = 0; i < ids.length; i += 100) {
    const rows = check<WordRow[]>(
      await contentDb()
        .from("words")
        .select(ENTRY_COLUMNS)
        .in("id", ids.slice(i, i + 100))
        .is("archived_at", null)
        .not("entry", "is", null),
    );
    for (const r of rows) out.set(r.id, toGroupWord(r));
  }
  return out;
}
