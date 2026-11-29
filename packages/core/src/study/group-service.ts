// S3 F9: word groups (list, one group's session pack, finishing a group), word roots, full entries.
// Content (groups, roots, entries) lives in the Content project; the learner's progress in `user_group_progress`.
import { aiAvailable, askNow } from "../ai/jobs";
import { contentDb } from "../content/client";
import { NotFoundError } from "../errors";
import { listOf, parseListParams, runList, type ListResult, type ListSpec } from "@exam-prep/shared";
import { awardXpOnce } from "../progress/service";
import type { UserContext } from "../user-context";
import { sentenceCheck } from "./ai-handlers";
import { masteryOf, newCardState, type MasteryStatus } from "./srs";
import { dayNumber, localDay } from "../progress/streak";
import { pageAll, saveWord, vocabToday } from "./vocab-service";
import {
  findForm, firstSense, hashOf, parsePassage, shuffleOptions, wordForms,
  type EntryPart, type GroupType, type PassageSegment, type WordEntry,
} from "./word-entry";

const DAY_MS = 24 * 60 * 60 * 1000;

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---- Shapes ----

export interface GroupCard {
  slug: string;
  type: GroupType;
  cefr: string;
  topic: string;
  titleEn: string;
  titleVi: string;
  wordCount: number;
  minutes: number | null;
  rootSlug: string | null;
  rootPart: string | null;
  status: "done" | "next" | "todo";
  /** Only for done groups: share of practice questions answered right on the first try (0–100). */
  accuracy: number | null;
}

export interface RootCard {
  slug: string;
  form: string;
  alt: string;
  meaningVi: string;
  cefr: string;
  wordCount: number;
  groupsTotal: number;
  groupsDone: number;
}

export interface GroupList {
  groups: GroupCard[];
  /** Roots that have at least one written group. */
  roots: RootCard[];
  /** Roots with no group written yet ("Sắp có"). */
  soonRoots: RootCard[];
  next: { slug: string; titleVi: string; titleEn: string; type: GroupType; cefr: string; wordCount: number } | null;
  doneCount: number;
  total: number;
  due: number;
  fresh: number;
  aiAvailable: boolean;
}

export interface GroupWord {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  ipaUk: string | null;
  ipaUs: string | null;
  forms: string[];
  entry: WordEntry;
}

export interface Mcq {
  q: string;
  options: string[];
  answer: number;
  whyVi: string;
}

export interface GroupExercises {
  fill: Mcq | null;
  coll: Mcq | null;
  form: (Mcq & { kindVi: string }) | null;
  listen: { say: string; hintVi: string; answer: string } | null;
  recall: Mcq | null;
  write: { promptVi: string } | null;
}

export interface GroupContrast {
  titleVi: string | null;
  rows: { label: string; noteVi: string; exampleEn: string | null }[];
}

export interface GroupDetail {
  slug: string;
  type: GroupType;
  cefr: string;
  topic: string;
  titleEn: string;
  titleVi: string;
  hookVi: string | null;
  linkVi: string | null;
  minutes: number;
  /** Shape depends on `type` (see word-groups-format.md); null for root groups. */
  diagram: unknown;
  passage: PassageSegment[];
  passageVi: string;
  contrast: GroupContrast | null;
  words: GroupWord[];
  root: { slug: string; form: string; alt: string; forms: string[]; meaningVi: string; part: string | null } | null;
  exercises: GroupExercises;
  /** Match step: `words[i]` goes with `definitions[match[i]]`. */
  match: { words: string[]; definitions: string[]; match: number[] };
  progress: { done: boolean; firstTryCorrect: number; questions: number } | null;
  nextSlug: string | null;
  aiAvailable: boolean;
}

type GroupRow = {
  id: string; slug: string; type: GroupType | null; cefr: string; topic: string; title_en: string; title_vi: string; sort_order: number;
  word_ids: string[]; minutes: number | null; root_slug: string | null; root_part: string | null;
};
type ProgressRow = { group_slug: string; first_try_correct: number; questions: number; words: number };

const GROUP_LIST_COLUMNS = "id, slug, type, cefr, topic, title_en, title_vi, sort_order, word_ids, minutes, root_slug, root_part";
const accuracyOf = (p: ProgressRow | undefined) => (p && p.questions > 0 ? Math.round((p.first_try_correct / p.questions) * 100) : null);

async function readGroupRows(): Promise<GroupRow[]> {
  return pageAll<GroupRow>((from, to) =>
    contentDb().from("word_groups").select(GROUP_LIST_COLUMNS).eq("program", "ielts").is("archived_at", null).order("sort_order").order("slug").range(from, to),
  );
}

async function readProgress(ctx: UserContext): Promise<Map<string, ProgressRow>> {
  const rows = await pageAll<ProgressRow>((from, to) => ctx.db.from("user_group_progress").select("group_slug, first_try_correct, questions, words").eq("program", "ielts").order("group_slug").range(from, to));
  return new Map(rows.map((r) => [r.group_slug, r]));
}

/** The group the learner should do next: the first one in course order that is not finished. */
export function nextGroupOf<T extends { slug: string }>(ordered: T[], done: Set<string>): T | null {
  return ordered.find((g) => !done.has(g.slug)) ?? null;
}

// ---- List ----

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
    soonRoots: cards.filter((r) => r.groupsTotal === 0),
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

// ---- One group ----

type RawMcq = { q?: string; options?: string[]; answer?: number; why_vi?: string; kind_vi?: string };

function mcqOf(raw: RawMcq | null | undefined, seed: number): Mcq | null {
  if (!raw?.q || !Array.isArray(raw.options) || typeof raw.answer !== "number") return null;
  const shuffled = shuffleOptions(raw.options, raw.answer, seed);
  return { q: raw.q, options: shuffled.options, answer: shuffled.answer, whyVi: raw.why_vi ?? "" };
}

type RawContrast = { word?: string; label?: string; note_vi?: string; example_en?: string | null };

/** Old groups have a list `[{ word, note_vi, example_en }]`, v2 groups `{ title_vi, rows }`. */
export function normalizeContrast(raw: unknown): GroupContrast | null {
  if (!raw) return null;
  const rows: RawContrast[] = Array.isArray(raw) ? raw : ((raw as { rows?: RawContrast[] }).rows ?? []);
  if (!rows.length) return null;
  return {
    titleVi: Array.isArray(raw) ? null : ((raw as { title_vi?: string }).title_vi ?? null),
    rows: rows.map((r) => ({ label: r.label ?? r.word ?? "", noteVi: r.note_vi ?? "", exampleEn: r.example_en ?? null })),
  };
}

type WordRow = { id: string; lemma: string; pos: string; cefr: string | null; ipa_uk: string | null; ipa_us: string | null; entry: WordEntry | null };
const ENTRY_COLUMNS = "id, lemma, pos, cefr, ipa_uk, ipa_us, entry";

function toGroupWord(r: WordRow): GroupWord {
  const entry = r.entry as WordEntry;
  return {
    id: r.id, lemma: r.lemma, pos: r.pos, cefr: r.cefr, ipaUk: entry.ipa_uk ?? r.ipa_uk, ipaUs: entry.ipa_us ?? r.ipa_us,
    forms: wordForms(r.lemma, r.pos, entry.forms ?? []), entry,
  };
}

async function entriesByIds(ids: string[]): Promise<Map<string, GroupWord>> {
  const out = new Map<string, GroupWord>();
  for (let i = 0; i < ids.length; i += 100) {
    const rows = check<WordRow[]>(await contentDb().from("words").select(ENTRY_COLUMNS).in("id", ids.slice(i, i + 100)).is("archived_at", null).not("entry", "is", null));
    for (const r of rows) out.set(r.id, toGroupWord(r));
  }
  return out;
}

/** Everything the browser needs to run one group session. Exercises come with shuffled options. */
export async function getGroup(ctx: UserContext, slug: string): Promise<GroupDetail> {
  const row = check<Record<string, unknown> | null>(
    await contentDb().from("word_groups").select("*").eq("program", "ielts").eq("slug", slug).is("archived_at", null).maybeSingle(),
  );
  if (!row) throw new NotFoundError("Group not found");
  const g = row as unknown as GroupRow & {
    hook_vi: string | null; link_vi: string | null; diagram: unknown; passage_en: string; passage_vi: string; contrast: unknown;
    exercises: Record<string, RawMcq & { say?: string; hint_vi?: string; answer?: string | number; prompt_vi?: string }> | null;
  };
  const type: GroupType = g.type ?? "topic";
  const byId = await entriesByIds(g.word_ids);
  const words = g.word_ids.map((id) => byId.get(id)).filter((w): w is GroupWord => Boolean(w));
  if (!words.length) throw new NotFoundError("Group has no written entries");

  let root: GroupDetail["root"] = null;
  if (g.root_slug) {
    const r = check<{ slug: string; form: string; alt: string; forms: string[]; meaning_vi: string } | null>(
      await contentDb().from("word_roots").select("slug, form, alt, forms, meaning_vi").eq("program", "ielts").eq("slug", g.root_slug).maybeSingle(),
    );
    if (r) root = { slug: r.slug, form: r.form, alt: r.alt, forms: r.forms, meaningVi: r.meaning_vi, part: g.root_part };
  }

  const ex = g.exercises;
  const seed = hashOf(slug);
  const exercises: GroupExercises = {
    fill: mcqOf(ex?.fill, seed + 1),
    coll: mcqOf(ex?.coll, seed + 2),
    form: ex?.form ? (() => { const m = mcqOf(ex.form, seed + 3); return m ? { ...m, kindVi: ex.form.kind_vi ?? "" } : null; })() : null,
    listen: ex?.listen?.say && ex.listen.answer ? { say: ex.listen.say, hintVi: ex.listen.hint_vi ?? "", answer: String(ex.listen.answer) } : null,
    recall: mcqOf(ex?.recall, seed + 5),
    write: ex?.write?.prompt_vi ? { promptVi: ex.write.prompt_vi } : null,
  };

  // Match: word ↔ English definition (first sense), definitions in a fixed shuffled order.
  const defs = words.map((w) => firstSense(w.entry)?.definition_en ?? "");
  const order = shuffleOptions(defs.map((_, i) => String(i)), 0, seed + 9).options.map(Number);
  const match = { words: words.map((w) => w.lemma), definitions: order.map((i) => defs[i]), match: words.map((_, i) => order.indexOf(i)) };

  const progressRow = check<ProgressRow | null>(
    await ctx.db.from("user_group_progress").select("group_slug, first_try_correct, questions, words").eq("program", "ielts").eq("group_slug", slug).maybeSingle(),
  );
  const all = await readGroupRows();
  const done = new Set((await readProgress(ctx)).keys());
  done.add(slug);

  return {
    slug, type, cefr: g.cefr, topic: g.topic, titleEn: g.title_en, titleVi: g.title_vi, hookVi: g.hook_vi, linkVi: g.link_vi,
    minutes: g.minutes ?? Math.max(4, Math.round(words.length * 1.2)), diagram: g.diagram ?? null,
    passage: parsePassage(g.passage_en), passageVi: g.passage_vi, contrast: normalizeContrast(g.contrast), words, root, exercises, match,
    progress: progressRow ? { done: true, firstTryCorrect: progressRow.first_try_correct, questions: progressRow.questions } : null,
    nextSlug: nextGroupOf(all, done)?.slug ?? null,
    aiAvailable: aiAvailable(),
  };
}

// ---- Finish ----

export interface GroupDoneInput {
  firstTryCorrect: number;
  questions: number;
}

/**
 * Finishing a group: its words go to "Từ của tôi" (source `group`) with 2 cards each (Recognition + Production, due tomorrow),
 * the result is saved, +25 XP once per group. Doing the group again updates the result and adds no cards or XP.
 */
export async function completeGroup(ctx: UserContext, slug: string, input: GroupDoneInput) {
  const g = check<{ slug: string; title_en: string; word_ids: string[] } | null>(
    await contentDb().from("word_groups").select("slug, title_en, word_ids").eq("program", "ielts").eq("slug", slug).is("archived_at", null).maybeSingle(),
  );
  if (!g) throw new NotFoundError("Group not found");
  const questions = Math.max(0, Math.round(input.questions));
  const firstTryCorrect = Math.min(questions, Math.max(0, Math.round(input.firstTryCorrect)));

  const before = check<{ content_ref: string | null }[]>(await ctx.db.from("user_words").select("content_ref").eq("kind", "word").in("content_ref", g.word_ids));
  const known = new Set(before.map((r) => r.content_ref));
  const userWordIds: string[] = [];
  for (const id of g.word_ids) userWordIds.push(await saveWord(ctx, { kind: "word", contentRef: id, source: "group", sourceRef: slug, sourceTitle: g.title_en }));

  const now = new Date();
  const dueTomorrow = new Date(now.getTime() + DAY_MS).toISOString();
  const cards = userWordIds.flatMap((userWordId) =>
    (["recognition", "production"] as const).map((direction) => ({ user_id: ctx.userId, user_word_id: userWordId, direction, ...newCardState(now), due: dueTomorrow })),
  );
  // Existing cards keep their schedule: only missing (word, direction) pairs are created.
  check(await ctx.db.from("srs_cards").upsert(cards, { onConflict: "user_word_id,direction", ignoreDuplicates: true }));

  check(
    await ctx.db.from("user_group_progress").upsert(
      { user_id: ctx.userId, program: "ielts", group_slug: slug, completed_at: now.toISOString(), first_try_correct: firstTryCorrect, questions, words: g.word_ids.length },
      { onConflict: "user_id,program,group_slug" },
    ),
  );
  const paid = await awardXpOnce(ctx, "vocab_session", `group:${slug}`);
  const all = await readGroupRows();
  const done = new Set((await readProgress(ctx)).keys());
  return {
    xp: paid ? 25 : 0,
    words: g.word_ids.length,
    newWords: g.word_ids.filter((id) => !known.has(id)).length,
    cards: cards.length,
    nextSlug: nextGroupOf(all, done)?.slug ?? null,
  };
}

// ---- Write a sentence with 2 group words ----

export type GroupSentenceResult =
  | { status: "few"; used: string[] }
  | { status: "done"; used: string[]; grammarOk: boolean; noteVi: string }
  | { status: "unavailable" | "quota" | "timeout" | "error"; used: string[] };

/** The sentence must use ≥ 2 words of the group; the AI then checks grammar and that the word is used right. */
export async function checkGroupSentence(ctx: UserContext, slug: string, sentence: string): Promise<GroupSentenceResult> {
  const g = check<{ word_ids: string[] } | null>(await contentDb().from("word_groups").select("word_ids").eq("program", "ielts").eq("slug", slug).is("archived_at", null).maybeSingle());
  if (!g) throw new NotFoundError("Group not found");
  const byId = await entriesByIds(g.word_ids);
  const text = sentence.trim().slice(0, 300);
  const used = [...byId.values()].filter((w) => findForm(text, w.forms)).map((w) => w.lemma);
  if (used.length < 2) return { status: "few", used };
  const res = await askNow(sentenceCheck, { word: used.join(", "), sentence: text }, ctx.userId);
  if (res.status !== "done") return { status: res.status === "unavailable" || res.status === "quota" || res.status === "timeout" ? res.status : "error", used };
  return { status: "done", used, grammarOk: res.result.usesWord && res.result.grammarOk, noteVi: res.result.noteVi };
}

// ---- Root overview ----

export interface RootWord {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  meaningVi: string | null;
  parts: EntryPart[];
  hasEntry: boolean;
}

export interface RootDetail {
  slug: string;
  form: string;
  alt: string;
  forms: string[];
  meaningVi: string;
  cefr: string;
  originNoteVi: string;
  affixes: { text: string; gloss_vi: string }[];
  words: RootWord[];
  groups: { slug: string; titleVi: string; titleEn: string; part: string | null; wordCount: number; done: boolean; status: GroupCard["status"] }[];
}

export async function getRoot(ctx: UserContext, slug: string): Promise<RootDetail> {
  const r = check<{ slug: string; form: string; alt: string; forms: string[]; meaning_vi: string; cefr: string; origin_note_vi: string; word_ids: string[]; affixes: { text: string; gloss_vi: string }[] } | null>(
    await contentDb().from("word_roots").select("slug, form, alt, forms, meaning_vi, cefr, origin_note_vi, word_ids, affixes").eq("program", "ielts").eq("slug", slug).is("archived_at", null).maybeSingle(),
  );
  if (!r) throw new NotFoundError("Root not found");
  const words = new Map<string, WordRow>();
  for (let i = 0; i < r.word_ids.length; i += 100) {
    for (const w of check<WordRow[]>(await contentDb().from("words").select(ENTRY_COLUMNS).in("id", r.word_ids.slice(i, i + 100)).is("archived_at", null))) words.set(w.id, w);
  }
  const [rows, progress] = await Promise.all([readGroupRows(), readProgress(ctx)]);
  const done = new Set(progress.keys());
  const next = nextGroupOf(rows, done);
  return {
    slug: r.slug, form: r.form, alt: r.alt, forms: r.forms, meaningVi: r.meaning_vi, cefr: r.cefr, originNoteVi: r.origin_note_vi, affixes: r.affixes ?? [],
    words: r.word_ids.map((id) => words.get(id)).filter((w): w is WordRow => Boolean(w)).map((w) => ({
      id: w.id, lemma: w.lemma, pos: w.pos, cefr: w.cefr, meaningVi: firstSense(w.entry)?.meaning_vi ?? null, parts: w.entry?.parts ?? [], hasEntry: Boolean(w.entry),
    })),
    groups: rows.filter((g) => g.root_slug === slug).map((g) => ({
      slug: g.slug, titleVi: g.title_vi, titleEn: g.title_en, part: g.root_part, wordCount: g.word_ids.length, done: done.has(g.slug),
      status: done.has(g.slug) ? "done" : g.slug === next?.slug ? "next" : "todo",
    })),
  };
}

// ---- Full entry of a word ----

export interface WordPage {
  lemma: string;
  entries: (GroupWord & { userWordId: string | null; status: MasteryStatus })[];
  group: { slug: string; titleVi: string; titleEn: string } | null;
}

/** All written entries of a headword (one per part of speech) plus the group it belongs to. */
export async function getWordPage(ctx: UserContext, lemma: string): Promise<WordPage> {
  const rows = check<WordRow[]>(
    await contentDb().from("words").select(ENTRY_COLUMNS).eq("lemma", lemma.toLowerCase()).is("archived_at", null).not("entry", "is", null).limit(6),
  );
  if (!rows.length) throw new NotFoundError("Word not found");
  const ids = rows.map((r) => r.id);
  const mine = check<{ id: string; content_ref: string; srs_cards: { state: string; scheduled_days: number; due: string }[] }[]>(
    await ctx.db.from("user_words").select("id, content_ref, srs_cards(state, scheduled_days, due)").eq("kind", "word").in("content_ref", ids) as never,
  );
  const groupRows = check<{ slug: string; title_vi: string; title_en: string }[]>(
    await contentDb().from("word_groups").select("slug, title_vi, title_en").eq("program", "ielts").is("archived_at", null).overlaps("word_ids", ids).limit(1),
  );
  return {
    lemma: rows[0].lemma,
    entries: rows.map((r) => {
      const m = mine.find((x) => x.content_ref === r.id);
      return { ...toGroupWord(r), userWordId: m?.id ?? null, status: m ? masteryOf(m.srs_cards) : "new" };
    }),
    group: groupRows[0] ? { slug: groupRows[0].slug, titleVi: groupRows[0].title_vi, titleEn: groupRows[0].title_en } : null,
  };
}

// ---- Overview for the review tab and the right column ----

export interface VocabOverview {
  due: number;
  recognition: number;
  production: number;
  /** Cards due on each of the next 7 days (index 0 = today, including overdue cards). */
  upcoming: number[];
  mine: { total: number; mastered: number; learning: number; fresh: number };
  groups: { done: number; total: number };
  todayDone: { review: boolean; group: boolean };
}

/** Counts for the "Ôn tập" tab and the right column of "Nhóm từ". `timezone` decides what "today" means. */
export async function vocabOverview(ctx: UserContext, timezone: string, now = new Date()): Promise<VocabOverview> {
  const cards = await pageAll<{ user_word_id: string; direction: "recognition" | "production"; due: string; state: string; scheduled_days: number }>((a, b) =>
    ctx.db.from("srs_cards").select("user_word_id, direction, due, state, scheduled_days").order("id").range(a, b) as never,
  );
  const dayOf = (iso: string) => localDay(new Date(iso), timezone);
  const today = localDay(now, timezone);
  const dayIndex = (iso: string) => Math.max(0, Math.round(dayNumber(dayOf(iso)) - dayNumber(today)));
  const upcoming = Array<number>(7).fill(0);
  const dueNow = cards.filter((c) => new Date(c.due) <= now);
  for (const c of cards) {
    const i = dayIndex(c.due);
    if (i < 7) upcoming[i]++;
  }
  const byWord = new Map<string, typeof cards>();
  for (const c of cards) byWord.set(c.user_word_id, [...(byWord.get(c.user_word_id) ?? []), c]);
  const total = check<{ id: string }[]>(await ctx.db.from("user_words").select("id").limit(5000)).length;
  const status = [...byWord.values()].map((cs) => masteryOf(cs.map((c) => ({ state: c.state, scheduled_days: c.scheduled_days, due: c.due }))));
  const [rows, progress, logs] = await Promise.all([
    readGroupRows(),
    ctx.db.from("user_group_progress").select("group_slug, completed_at").eq("program", "ielts").limit(1000),
    ctx.db.from("review_logs").select("reviewed_at").gte("reviewed_at", new Date(now.getTime() - 2 * DAY_MS).toISOString()).limit(1000),
  ]);
  const progressRows = check<{ group_slug: string; completed_at: string }[]>(progress);
  return {
    due: new Set(dueNow.map((c) => c.user_word_id)).size,
    recognition: dueNow.filter((c) => c.direction === "recognition").length,
    production: dueNow.filter((c) => c.direction === "production").length,
    upcoming,
    mine: {
      total,
      mastered: status.filter((s) => s === "mastered").length,
      learning: status.filter((s) => s === "learning").length,
      fresh: Math.max(0, total - byWord.size),
    },
    groups: { done: progressRows.filter((p) => rows.some((g) => g.slug === p.group_slug)).length, total: rows.length },
    todayDone: {
      review: check<{ reviewed_at: string }[]>(logs).some((l) => dayOf(l.reviewed_at) === today),
      group: progressRows.some((p) => dayOf(p.completed_at) === today),
    },
  };
}
