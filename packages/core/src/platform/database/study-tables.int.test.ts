import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminContentDb, contentDb, hasContentDb } from "./content-client";
import { createTestUser, hasSupabase, type TestUser } from "../../test/users";

describe.skipIf(!hasSupabase)("S3 personal tables and row-level security", () => {
  let a: TestUser;
  let b: TestUser;

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
  });

  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("a user saves a word with 2 cards; another user cannot read, change or delete them", async () => {
    const word = await a.client
      .from("user_words")
      .insert({ user_id: a.id, content_ref: randomUUID(), source: "library" })
      .select()
      .single();
    expect(word.error).toBeNull();
    const cards = await a.client
      .from("srs_cards")
      .insert(["recognition", "production"].map((direction) => ({ user_id: a.id, user_word_id: word.data!.id, direction })))
      .select();
    expect(cards.data).toHaveLength(2);

    expect((await b.client.from("user_words").select("id").eq("id", word.data!.id)).data).toEqual([]);
    expect((await b.client.from("srs_cards").select("id").eq("user_word_id", word.data!.id)).data).toEqual([]);
    await b.client.from("user_words").update({ custom_meaning_vi: "hacked" }).eq("id", word.data!.id);
    await b.client.from("srs_cards").delete().eq("user_word_id", word.data!.id);
    const after = await a.client.from("user_words").select("custom_meaning_vi").eq("id", word.data!.id).single();
    expect(after.data?.custom_meaning_vi).toBeNull();
    expect((await a.client.from("srs_cards").select("id").eq("user_word_id", word.data!.id)).data).toHaveLength(2);
  });

  it("deleting a word deletes its cards", async () => {
    const word = await a.client.from("user_words").insert({ user_id: a.id, custom_text: "Delete me", source: "manual" }).select().single();
    await a.client.from("srs_cards").insert({ user_id: a.id, user_word_id: word.data!.id, direction: "recognition" });
    await a.client.from("user_words").delete().eq("id", word.data!.id);
    expect((await a.client.from("srs_cards").select("id").eq("user_word_id", word.data!.id)).data).toEqual([]);
  });

  it("the same custom word cannot be saved twice (case-insensitive)", async () => {
    await a.client.from("user_words").insert({ user_id: a.id, custom_text: "Resilient", source: "manual" });
    const dup = await a.client.from("user_words").insert({ user_id: a.id, custom_text: "resilient", source: "manual" });
    expect(dup.error?.code).toBe("23505");
  });

  it("a user cannot write rows for someone else", async () => {
    for (const [table, row] of [
      ["user_words", { custom_text: "x", source: "manual" }],
      ["grammar_progress", { lesson_ref: randomUUID() }],
      ["grammar_mistakes", { exercise_ref: randomUUID(), lesson_ref: randomUUID(), user_answer: "x" }],
      ["grammar_checks", { start_tier: "a1a2" }],
      ["dictation_attempts", { item_ref: randomUUID(), mode: "full" }],
      ["user_ideas", { text: "x" }],
    ] as const) {
      const res = await a.client.from(table).insert({ ...row, user_id: b.id });
      expect(res.error, table).not.toBeNull();
    }
  });

  it("new settings columns have the spec defaults", async () => {
    const res = await a.client.from("user_settings").select("vocab_mode, vocab_batch, vocab_exercises, grammar_explain_lang").single();
    expect(res.data).toEqual({
      vocab_mode: "mixed",
      vocab_batch: 40,
      vocab_exercises: ["flip", "choice", "typing"],
      grammar_explain_lang: "vi",
    });
  });
});

describe.skipIf(!hasContentDb)("S3 content tables", () => {
  const id = randomUUID();
  afterAll(async () => {
    await adminContentDb().from("words").delete().eq("id", id);
  });

  it("the app can read words but cannot write them", async () => {
    const row = { id, lemma: `rls-test-${id}`, pos: "noun", cefr: "A1", is_ready: true };
    expect((await adminContentDb().from("words").insert(row)).error).toBeNull();
    expect((await contentDb().from("words").select("id").eq("id", id)).data).toHaveLength(1);
    expect(
      (
        await contentDb()
          .from("words")
          .insert({ ...row, id: randomUUID(), lemma: "x" })
      ).error,
    ).not.toBeNull();
    await contentDb().from("words").update({ meaning_vi: "hacked" }).eq("id", id);
    const after = await adminContentDb().from("words").select("meaning_vi").eq("id", id).single();
    expect(after.data?.meaning_vi).toBeNull();
  });
});
