import { listOf, type ListResult, type ListSpec } from "@exam-prep/shared";
import { contentDb } from "../../../platform/database/content-client";
import type { UserContext } from "../../../platform/user-context";
import { check } from "../../../platform/database/check-result";
import { myStates, stateOf } from "./repo";

export async function listCollocations(ctx: UserContext) {
  const rows = check<{ id: string; phrase: string; topic: string; meaning_vi: string; example: string; cefr: string }[]>(
    await contentDb()
      .from("collocations")
      .select("id, phrase, topic, meaning_vi, example, cefr")
      .is("archived_at", null)
      .order("sort_order"),
  );
  const states = await myStates(ctx);
  return rows.map((r) => ({ ...r, ...stateOf(states, r.id) }));
}

export interface PhrasalRow {
  id: string;
  phrase: string;
  verb: string;
  particle: string;
  topic: string | null;
  pattern: string | null;
  type: string | null;
  register: string | null;
  formal_alt: string | null;
  band: number | null;
  freq_rank: number | null;
  senses: { definition_en?: string; meaning_vi?: string; example?: string }[] | null;
}

export async function listPhrasalVerbs(ctx: UserContext) {
  const rows = check<PhrasalRow[]>(
    await contentDb()
      .from("phrasal_verbs")
      .select("id, phrase, verb, particle, topic, pattern, type, register, formal_alt, band, senses, freq_rank")
      .is("archived_at", null)
      .order("particle")
      .order("freq_rank"),
  );
  const states = await myStates(ctx);
  return rows.map((r) => ({ ...r, senses: r.senses ?? [], ...stateOf(states, r.id) }));
}

export type CollocationItem = Awaited<ReturnType<typeof listCollocations>>[number];
export type PhrasalItem = Awaited<ReturnType<typeof listPhrasalVerbs>>[number];

export const COLLOCATION_LIST: ListSpec<CollocationItem> = {
  mode: "page",
  size: 10,
  text: (c) => `${c.phrase} ${c.meaning_vi ?? ""}`,
  filters: { topic: (c) => c.topic, cefr: (c) => c.cefr },
};

export const PHRASAL_LIST: ListSpec<PhrasalItem> = {
  mode: "page",
  size: 10,
  text: (p) => `${p.phrase} ${p.senses.map((x) => x.meaning_vi ?? "").join(" ")}`,
  filters: { type: (p) => p.type, use: (p) => p.register },
};

export const byText =
  <T>(key: (item: T) => string) =>
  (a: T, b: T) =>
    key(a).localeCompare(key(b));

export async function listCollocationPage(ctx: UserContext, raw: Record<string, string | undefined>): Promise<ListResult<CollocationItem>> {
  const rows = (await listCollocations(ctx)).sort(
    (a, b) => a.topic.localeCompare(b.topic) || a.phrase.localeCompare(b.phrase) || (a.id < b.id ? -1 : 1),
  );
  return listOf(rows, raw, COLLOCATION_LIST);
}

export async function listPhrasalPage(ctx: UserContext, raw: Record<string, string | undefined>): Promise<ListResult<PhrasalItem>> {
  const rows = (await listPhrasalVerbs(ctx)).sort(byText((p) => p.phrase));
  return listOf(rows, raw, PHRASAL_LIST);
}

export async function listIdeas(ctx: UserContext) {
  const ideas = check<Record<string, unknown>[]>(
    await contentDb()
      .from("ideas")
      .select("id, topic, side, claim, reason, example, explanation_vi, band, use_for")
      .is("archived_at", null)
      .order("sort_order"),
  );
  const mine = check<{ id: string; idea_ref: string | null; topic: string | null; text: string; created_at: string }[]>(
    await ctx.db.from("user_ideas").select("id, idea_ref, topic, text, created_at").order("created_at", { ascending: false }),
  );
  return { ideas, mine };
}

export async function saveIdea(ctx: UserContext, input: { text: string; topic?: string | null; ideaRef?: string | null }) {
  const text = input.text.trim().slice(0, 600);
  const row = check<{ id: string }>(
    await ctx.db
      .from("user_ideas")
      .insert({ user_id: ctx.userId, text, topic: input.topic ?? null, idea_ref: input.ideaRef ?? null })
      .select("id")
      .single(),
  );
  return row.id;
}

export async function deleteIdea(ctx: UserContext, id: string) {
  check(await ctx.db.from("user_ideas").delete().eq("id", id));
}
