import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { ProgressRow } from "../domain/group-rows";
import type { MyWordRow } from "../domain/library-word";
import type { CardRow, ExistingWord, GroupProgressStore, SrsStore, UserWordStore } from "../domain/vocabulary-repository";
import { inBatches, pageAll } from "./page-all";

const PROGRAM = "ielts";
const MY_WORD_COLUMNS =
  "id, kind, content_ref, custom_text, custom_meaning_vi, source, source_ref, source_title, contexts, created_at, srs_cards(state, scheduled_days, due)";
const CARD_STATE_COLUMNS = "id, state, due, stability, difficulty, elapsed_days, scheduled_days, reps, lapses, last_review";
const INSERT_CHUNK = 200;

export const supabaseUserWords = (client: DbClient): UserWordStore => ({
  all: () =>
    pageAll<MyWordRow>((from, to) => client.from("user_words").select(MY_WORD_COLUMNS).order("created_at").range(from, to) as never),
  byRefs: (refs) =>
    inBatches(refs, 100, async (batch) =>
      check<MyWordRow[]>((await client.from("user_words").select(MY_WORD_COLUMNS).in("content_ref", batch)) as never),
    ),
  async findByRef(kind, ref) {
    return check<ExistingWord | null>(
      await client.from("user_words").select("id, contexts, custom_meaning_vi").eq("kind", kind).eq("content_ref", ref).maybeSingle(),
    );
  },
  async findByText(kind, text) {
    return check<ExistingWord | null>(
      await client
        .from("user_words")
        .select("id, contexts, custom_meaning_vi")
        .eq("kind", kind)
        .is("content_ref", null)
        .ilike("custom_text", text.replace(/[%_]/g, "\\$&"))
        .maybeSingle(),
    );
  },
  async update(id, patch) {
    check(await client.from("user_words").update(patch).eq("id", id));
  },
  async insert(userId, word) {
    return check<{ id: string }>(
      await client
        .from("user_words")
        .insert({ user_id: userId, ...word })
        .select("id")
        .single(),
    ).id;
  },
  async insertMany(userId, words) {
    for (let at = 0; at < words.length; at += INSERT_CHUNK) {
      const { error } = await client
        .from("user_words")
        .insert(words.slice(at, at + INSERT_CHUNK).map((word) => ({ user_id: userId, ...word })));
      if (error) return false;
    }
    return true;
  },
  async setMeaning(id, meaning) {
    return (
      check<{ id: string }[]>(await client.from("user_words").update({ custom_meaning_vi: meaning }).eq("id", id).select("id")).length > 0
    );
  },
  async remove(id) {
    return check<{ id: string }[]>(await client.from("user_words").delete().eq("id", id).select("id")).length > 0;
  },
  async count() {
    return check<{ id: string }[]>(await client.from("user_words").select("id").limit(5000)).length;
  },
  async myIdeas() {
    return check(await client.from("user_ideas").select("id, idea_ref, topic, text, created_at").order("created_at", { ascending: false }));
  },
  async addIdea(userId, idea) {
    return check<{ id: string }>(
      await client
        .from("user_ideas")
        .insert({ user_id: userId, ...idea })
        .select("id")
        .single(),
    ).id;
  },
  async removeIdea(id) {
    check(await client.from("user_ideas").delete().eq("id", id));
  },
});

export const supabaseSrs = (client: DbClient): SrsStore => ({
  async settings(userId) {
    return check(await client.from("user_settings").select("vocab_mode, vocab_batch, vocab_exercises").eq("user_id", userId).single());
  },
  async saveSettings(userId, settings) {
    check(await client.from("user_settings").update(settings).eq("user_id", userId));
  },
  cards: () =>
    pageAll<CardRow>(
      (from, to) =>
        client.from("srs_cards").select("user_word_id, direction, due, state, scheduled_days").order("id").range(from, to) as never,
    ),
  dueCards: (at) =>
    pageAll<CardRow>(
      (from, to) =>
        client
          .from("srs_cards")
          .select("user_word_id, direction, due, state, scheduled_days")
          .lte("due", at)
          .order("due")
          .order("id")
          .range(from, to) as never,
    ),
  async card(userWordId, direction) {
    return check(
      (await client
        .from("srs_cards")
        .select(CARD_STATE_COLUMNS)
        .eq("user_word_id", userWordId)
        .eq("direction", direction)
        .maybeSingle()) as never,
    );
  },
  async saveCard(userId, card) {
    return check<{ id: string }>(
      await client
        .from("srs_cards")
        .upsert({ ...card, user_id: userId }, { onConflict: "user_word_id,direction" })
        .select("id")
        .single(),
    ).id;
  },
  async addCards(userId, cards) {
    check(
      await client.from("srs_cards").upsert(
        cards.map((card) => ({ ...card, user_id: userId })),
        { onConflict: "user_word_id,direction", ignoreDuplicates: true },
      ),
    );
  },
  async addLog(userId, log) {
    check(await client.from("review_logs").insert({ user_id: userId, ...log }));
  },
  async sessionAnswered(sessionId) {
    return check<{ id: string }[]>(await client.from("review_logs").select("id").eq("session_id", sessionId).limit(1)).length > 0;
  },
  async reviewedWordIds() {
    const rows = await pageAll<{ user_word_id: string }>(
      (from, to) => client.from("srs_cards").select("user_word_id").gt("reps", 0).order("id").range(from, to) as never,
    );
    return rows.map((row) => row.user_word_id);
  },
  async reviewsSince(since) {
    return check<{ reviewed_at: string }[]>(
      await client.from("review_logs").select("reviewed_at").gte("reviewed_at", since).limit(1000),
    ).map((row) => row.reviewed_at);
  },
});

export const supabaseGroupProgress = (client: DbClient): GroupProgressStore => ({
  progress: () =>
    pageAll<ProgressRow>((from, to) =>
      client
        .from("user_group_progress")
        .select("group_slug, first_try_correct, questions, words")
        .eq("program", PROGRAM)
        .order("group_slug")
        .range(from, to),
    ),
  async progressOf(slug) {
    return check<ProgressRow | null>(
      await client
        .from("user_group_progress")
        .select("group_slug, first_try_correct, questions, words")
        .eq("program", PROGRAM)
        .eq("group_slug", slug)
        .maybeSingle(),
    );
  },
  async completions() {
    return check(await client.from("user_group_progress").select("group_slug, completed_at").eq("program", PROGRAM).limit(1000));
  },
  async complete(userId, slug, result) {
    check(
      await client
        .from("user_group_progress")
        .upsert({ user_id: userId, program: PROGRAM, group_slug: slug, ...result }, { onConflict: "user_id,program,group_slug" }),
    );
  },
});
