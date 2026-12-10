import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { EntryRow, GroupRow } from "../domain/group-rows";
import type { RootRow, WordLibrary } from "../domain/vocabulary-repository";
import { inBatches, pageAll } from "./page-all";

const PROGRAM = "ielts";
const ENTRY_COLUMNS = "id, lemma, pos, cefr, ipa_uk, ipa_us, entry";
const GROUP_LIST_COLUMNS = "id, slug, type, cefr, topic, title_en, title_vi, sort_order, word_ids, minutes, root_slug, root_part";

type GroupContent = Pick<
  WordLibrary,
  "groups" | "group" | "groupOfWords" | "entriesByIds" | "entriesByLemma" | "wordsWithEntry" | "roots" | "root"
>;

export const supabaseGroupContent = (): GroupContent => ({
  groups: () =>
    pageAll<GroupRow>((from, to) =>
      contentDb()
        .from("word_groups")
        .select(GROUP_LIST_COLUMNS)
        .eq("program", PROGRAM)
        .is("archived_at", null)
        .order("sort_order")
        .order("slug")
        .range(from, to),
    ),
  async group(slug) {
    return check(
      await contentDb().from("word_groups").select("*").eq("program", PROGRAM).eq("slug", slug).is("archived_at", null).maybeSingle(),
    );
  },
  async groupOfWords(ids) {
    const rows = check<{ slug: string; title_vi: string; title_en: string }[]>(
      await contentDb()
        .from("word_groups")
        .select("slug, title_vi, title_en")
        .eq("program", PROGRAM)
        .is("archived_at", null)
        .overlaps("word_ids", ids)
        .limit(1),
    );
    return rows[0] ?? null;
  },
  entriesByIds: (ids) =>
    inBatches(ids, 100, async (batch) =>
      check<EntryRow[]>(
        await contentDb().from("words").select(ENTRY_COLUMNS).in("id", batch).is("archived_at", null).not("entry", "is", null),
      ),
    ),
  async entriesByLemma(lemma) {
    return check<EntryRow[]>(
      await contentDb()
        .from("words")
        .select(ENTRY_COLUMNS)
        .eq("lemma", lemma.toLowerCase())
        .is("archived_at", null)
        .not("entry", "is", null)
        .limit(6),
    );
  },
  wordsWithEntry: (ids) =>
    inBatches(ids, 100, async (batch) =>
      check<EntryRow[]>(await contentDb().from("words").select(ENTRY_COLUMNS).in("id", batch).is("archived_at", null)),
    ),
  async roots() {
    return check<RootRow[]>(
      await contentDb()
        .from("word_roots")
        .select("slug, form, alt, forms, meaning_vi, cefr, origin_note_vi, word_ids, affixes")
        .eq("program", PROGRAM)
        .is("archived_at", null)
        .order("sort_order")
        .limit(1000),
    );
  },
  async root(slug) {
    return check<RootRow | null>(
      await contentDb()
        .from("word_roots")
        .select("slug, form, alt, forms, meaning_vi, cefr, origin_note_vi, word_ids, affixes")
        .eq("program", PROGRAM)
        .eq("slug", slug)
        .is("archived_at", null)
        .maybeSingle(),
    );
  },
});
