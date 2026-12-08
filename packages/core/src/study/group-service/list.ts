import { listOf, parseListParams, runList, type ListResult, type ListSpec } from "@exam-prep/shared";
import { aiAvailable } from "../../ai/jobs";
import { contentDb } from "../../content/client";
import { check } from "../../db/check";
import type { UserContext } from "../../user-context";
import { vocabToday } from "../vocab-service";
import { accuracyOf, nextGroupOf, readGroupRows, readProgress, type GroupRow } from "./repo";
import type { GroupCard, GroupList, RootCard } from "./types";

interface Cards {
  rows: GroupRow[];
  groups: GroupCard[];
  roots: RootCard[];
  next: GroupRow | null;
  today: { due: number; fresh: number };
}

async function readCards(ctx: UserContext): Promise<Cards> {
  const [rows, progress, today] = await Promise.all([readGroupRows(), readProgress(ctx), vocabToday(ctx)]);
  const done = new Set(progress.keys());
  const next = nextGroupOf(rows, done);
  const groups: GroupCard[] = rows.map((g) => ({
    slug: g.slug, type: g.type ?? "topic", cefr: g.cefr, topic: g.topic, titleEn: g.title_en, titleVi: g.title_vi, wordCount: g.word_ids.length,
    minutes: g.minutes, rootSlug: g.root_slug, rootPart: g.root_part, status: done.has(g.slug) ? "done" : g.slug === next?.slug ? "next" : "todo",
    accuracy: accuracyOf(progress.get(g.slug)),
  }));
  const rootRows = check<{ slug: string; form: string; alt: string; meaning_vi: string; cefr: string; word_ids: string[] }[]>(
    await contentDb().from("word_roots").select("slug, form, alt, meaning_vi, cefr, word_ids").eq("program", "ielts").is("archived_at", null).order("sort_order").limit(1000),
  );
  const roots: RootCard[] = rootRows.map((r) => {
    const own = rows.filter((g) => g.root_slug === r.slug);
    return {
      slug: r.slug, form: r.form, alt: r.alt, meaningVi: r.meaning_vi, cefr: r.cefr, wordCount: r.word_ids.length,
      groupsTotal: own.length, groupsDone: own.filter((g) => done.has(g.slug)).length,
    };
  });
  return { rows, groups, roots, next, today };
}

export async function listGroups(ctx: UserContext): Promise<GroupList> {
  const { groups, roots: cards, next, today } = await readCards(ctx);
  return {
    groups,
    roots: cards.filter((r) => r.groupsTotal > 0),
    next: next ? { slug: next.slug, titleVi: next.title_vi, titleEn: next.title_en, type: next.type ?? "topic", cefr: next.cefr, wordCount: next.word_ids.length } : null,
    doneCount: groups.filter((g) => g.status === "done").length,
    total: groups.length,
    due: today.due,
    fresh: today.fresh,
    aiAvailable: aiAvailable(),
  };
}

// ---- Paged lists (L1 groups, L2 roots): search + filters + page, docs/specs/design/lists.md ----

const CEFR_RANK: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
const byLevel = (a: { cefr: string }, b: { cefr: string }) => (CEFR_RANK[a.cefr] ?? 9) - (CEFR_RANK[b.cefr] ?? 9);

/** Groups of one page: by level then course order; search matches the titles and the words inside the group. */
export async function listGroupPage(ctx: UserContext, raw: Record<string, string | undefined>): Promise<ListResult<GroupCard>> {
  const { rows, groups } = await readCards(ctx);
  const wordIds = new Map(rows.map((g) => [g.slug, g.word_ids]));
  const params = parseListParams(raw, GROUP_LIST);
  let hit = new Set<string>();
  if (params.q) {
    const q = params.q.toLowerCase().replace(/[^\p{L}\p{N} '-]/gu, "");
    const found = q ? check<{ id: string }[]>(await contentDb().from("words").select("id").is("archived_at", null).ilike("lemma", `%${q}%`).limit(2000)) : [];
    hit = new Set(found.map((w) => w.id));
  }
  const spec: ListSpec<GroupCard> = { ...GROUP_LIST, extra: (g) => (wordIds.get(g.slug) ?? []).some((id) => hit.has(id)) };
  return runList([...groups].sort(byLevel), params, spec);
}

export const GROUP_LIST: ListSpec<GroupCard> = {
  mode: "page",
  size: 12,
  text: (g) => `${g.titleVi} ${g.titleEn}`,
  filters: {
    type: (g) => g.type,
    cefr: (g) => g.cefr,
    topic: (g) => g.topic,
    status: (g) => (g.status === "done" ? "done" : "new"),
  },
  values: { status: ["new", "done"] },
};

export const ROOT_LIST: ListSpec<RootCard> = {
  mode: "page",
  size: 12,
  text: (r) => `${r.form} ${r.alt} ${r.meaningVi}`,
  filters: {
    cefr: (r) => r.cefr,
    status: (r) => (r.groupsDone === 0 ? "new" : r.groupsDone >= r.groupsTotal ? "done" : "doing"),
  },
  values: { status: ["new", "doing", "done"] },
};

/** Roots that have at least one written group, by level then A–Z. */
export async function listRootPage(ctx: UserContext, raw: Record<string, string | undefined>): Promise<ListResult<RootCard>> {
  const { roots } = await readCards(ctx);
  const written = roots.filter((r) => r.groupsTotal > 0).sort((a, b) => byLevel(a, b) || a.form.localeCompare(b.form) || (a.slug < b.slug ? -1 : 1));
  return listOf(written, raw, ROOT_LIST);
}

/** Slug of the next group to learn (null when none is written or all are done). Used by the road link. */
export async function nextGroupSlug(ctx: UserContext): Promise<string | null> {
  const [rows, progress] = await Promise.all([readGroupRows(), readProgress(ctx)]);
  return nextGroupOf(rows, new Set(progress.keys()))?.slug ?? null;
}
