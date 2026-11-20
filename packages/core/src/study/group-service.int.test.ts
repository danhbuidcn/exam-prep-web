// @vitest-environment node
// Needs local Supabase (personal + content) with the v2 migration and `node content/scripts/word-groups/seed.mjs` applied.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { contentDb, hasContentDb } from "../content/client";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";
import type { UserContext } from "../user-context";
import { checkGroupSentence, completeGroup, getGroup, getRoot, getWordPage, listGroups, nextGroupSlug, vocabOverview } from "./group-service";
import { startSession } from "./srs-service";
import { listMyWords } from "./vocab-service";

const ready = hasSupabase && hasContentDb;
const NEW = { firstTryCorrect: 5, questions: 6 };

describe.skipIf(!ready)("F9 word groups (local Supabase)", () => {
  let a: TestUser;
  let b: TestUser;
  let ca: UserContext;
  let cb: UserContext;

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    ca = { db: a.client, userId: a.id } as UserContext;
    cb = { db: b.client, userId: b.id } as UserContext;
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("lists groups in course order with one next group and the roots", async () => {
    const list = await listGroups(ca);
    expect(list.total).toBeGreaterThanOrEqual(15);
    expect(list.groups.filter((g) => g.status === "next")).toHaveLength(1);
    expect(list.next?.slug).toBe(list.groups[0].slug);
    expect(list.roots.map((r) => r.slug)).toContain("pend");
    expect(list.soonRoots.every((r) => r.groupsTotal === 0)).toBe(true);
    expect(await nextGroupSlug(ca)).toBe(list.next?.slug);
  });

  it("a group pack has a passage, shuffled exercises whose answer points at the right option, and a match key", async () => {
    const g = await getGroup(ca, "b2-general-root-pend-hang");
    expect(g.type).toBe("root");
    expect(g.words.length).toBeGreaterThanOrEqual(6);
    expect(g.root?.form).toBe("-pend-");
    expect(g.passage.some((s) => s.lemma)).toBe(true);
    const raw = (await contentDb().from("word_groups").select("exercises").eq("slug", g.slug).single()).data!.exercises;
    expect(g.exercises.fill!.options[g.exercises.fill!.answer]).toBe(raw.fill.options[raw.fill.answer]);
    expect(g.exercises.recall!.options[g.exercises.recall!.answer]).toBe(raw.recall.options[raw.recall.answer]);
    g.match.words.forEach((_, i) => expect(g.match.definitions[g.match.match[i]]).toBe(g.words[i].entry.senses[0].definition_en));
    expect(g.progress).toBeNull();
  });

  it("finishing a group saves its words with 2 cards each, +25 XP once, and moves the next group on", async () => {
    const before = await listGroups(ca);
    const slug = before.next!.slug;
    const detail = await getGroup(ca, slug);
    const first = await completeGroup(ca, slug, NEW);
    expect(first).toMatchObject({ xp: 25, words: detail.words.length, cards: detail.words.length * 2 });
    expect(first.nextSlug).not.toBe(slug);
    const again = await completeGroup(ca, slug, { firstTryCorrect: 6, questions: 6 });
    expect(again).toMatchObject({ xp: 0, newWords: 0 });
    const after = await listGroups(ca);
    expect(after.doneCount).toBe(1);
    expect(after.groups.find((g) => g.slug === slug)).toMatchObject({ status: "done", accuracy: 100 });
    expect(after.next?.slug).toBe(first.nextSlug);
    const mine = await listMyWords(ca, { source: "group" });
    expect(mine.total).toBe(detail.words.length);
    expect(mine.words.every((w) => !w.missingMeaning && w.source === "group" && w.sourceRef === slug)).toBe(true);
    const { data: cards } = await ca.db.from("srs_cards").select("direction, due");
    expect(cards).toHaveLength(detail.words.length * 2);
    expect(cards!.every((c) => new Date(c.due).getTime() > Date.now())).toBe(true);
    // The other learner sees none of it.
    expect((await listGroups(cb)).doneCount).toBe(0);
    expect((await getGroup(cb, slug)).progress).toBeNull();
  });

  it("review sessions use the entry example as context for group words", async () => {
    const { data: cards } = await ca.db.from("srs_cards").select("id").limit(1);
    expect(cards).toHaveLength(1);
    await ca.db.from("srs_cards").update({ due: new Date(Date.now() - 1000).toISOString() }).eq("user_id", ca.userId);
    const session = await startSession(ca, { kind: "review" });
    const withEntry = session.steps.filter((s) => s.word.hasEntry);
    expect(withEntry.length).toBeGreaterThan(0);
    expect(withEntry.every((s) => s.word.exampleEn && s.word.meaningVi)).toBe(true);
  });

  it("root overview: words in table order with parts, groups with status", async () => {
    const root = await getRoot(ca, "pend");
    expect(root.words.length).toBe(14);
    expect(root.groups.length).toBeGreaterThanOrEqual(2);
    expect(root.words.find((w) => w.lemma === "suspend")?.parts.map((p) => p.kind)).toContain("root");
    await expect(getRoot(ca, "nope")).rejects.toThrow("Root not found");
  });

  it("word page returns the entry and its group", async () => {
    const page = await getWordPage(ca, "suspend");
    expect(page.entries[0].entry.senses.length).toBeGreaterThan(0);
    expect(page.group?.slug).toMatch(/pend/);
    await expect(getWordPage(ca, "zzzznotaword")).rejects.toThrow("Word not found");
  });

  it("sentence check needs 2 group words", async () => {
    const r = await checkGroupSentence(ca, "b2-general-root-pend-hang", "I like pending things.");
    expect(r.status).toBe("few");
    const two = await checkGroupSentence(ca, "b2-general-root-pend-hang", "The pending order was suspended.");
    expect(two.used.sort()).toEqual(["pending", "suspend"]);
  });

  it("overview counts due cards, the next 7 days, my words and today's tasks", async () => {
    const empty = await vocabOverview(cb, "Asia/Ho_Chi_Minh");
    expect(empty).toMatchObject({ due: 0, mine: { total: 0 }, todayDone: { review: false, group: false } });
    expect(empty.upcoming).toHaveLength(7);
    const o = await vocabOverview(ca, "Asia/Ho_Chi_Minh");
    expect(o.mine.total).toBeGreaterThan(0);
    expect(o.groups.done).toBeGreaterThanOrEqual(1);
    expect(o.groups.total).toBeGreaterThanOrEqual(15);
    expect(o.todayDone.group).toBe(true);
    expect(o.upcoming.reduce((x, y) => x + y, 0)).toBeGreaterThan(0);
  });
});
