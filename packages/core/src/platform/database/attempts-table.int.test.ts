import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestUser, hasSupabase, type TestUser } from "../../test/users";

describe.skipIf(!hasSupabase)("attempts table and row-level security", () => {
  let a: TestUser;
  let b: TestUser;
  const testRef = randomUUID();
  const base = { program: "ielts", test_ref: testRef, content_version: 1, mode: "practice", skill: "listening" };

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
  });

  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("a user saves and reads own attempt (answers as jsonb)", async () => {
    const answers = { q1: { value: "B", flagged: true } };
    const ins = await a.client
      .from("attempts")
      .insert({ ...base, user_id: a.id, answers })
      .select()
      .single();
    expect(ins.error).toBeNull();
    expect(ins.data?.status).toBe("in_progress");
    expect(ins.data?.answers).toEqual(answers);
    expect((await a.client.from("attempts").select("id").eq("id", ins.data!.id)).data).toHaveLength(1);
  });

  it("another user cannot read, update or delete it", async () => {
    const mine = (await a.client.from("attempts").select("id").eq("test_ref", testRef)).data!;
    expect(mine).toHaveLength(1);
    expect((await b.client.from("attempts").select("id").eq("id", mine[0].id)).data).toEqual([]);
    await b.client.from("attempts").update({ notes: "hacked" }).eq("id", mine[0].id);
    await b.client.from("attempts").delete().eq("id", mine[0].id);
    const after = await a.client.from("attempts").select("notes").eq("id", mine[0].id).single();
    expect(after.data?.notes).toBeNull();
  });

  it("a user cannot create an attempt for someone else", async () => {
    const res = await a.client.from("attempts").insert({ ...base, user_id: b.id, test_ref: randomUUID() });
    expect(res.error).not.toBeNull();
  });

  it("allows only one unfinished attempt per test and mode, but a new one after submit", async () => {
    const dup = await a.client.from("attempts").insert({ ...base, user_id: a.id });
    expect(dup.error?.code).toBe("23505");
    const other = await a.client.from("attempts").insert({ ...base, user_id: a.id, mode: "exam" });
    expect(other.error).toBeNull();
    await a.client.from("attempts").update({ status: "submitted" }).eq("test_ref", testRef).eq("mode", "practice");
    const again = await a.client.from("attempts").insert({ ...base, user_id: a.id });
    expect(again.error).toBeNull();
  });

  it("deleting the user removes the attempts", async () => {
    const c = await createTestUser();
    await c.client.from("attempts").insert({ ...base, user_id: c.id, test_ref: randomUUID() });
    await c.remove();
    const { admin } = await import("../../test/users");
    expect((await admin().from("attempts").select("id").eq("user_id", c.id)).data).toEqual([]);
  });
});
