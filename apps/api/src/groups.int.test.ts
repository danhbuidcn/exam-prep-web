// @vitest-environment node
// Needs local Supabase with the F9 migrations and the seeded pilot groups (node content/scripts/word-groups/seed.mjs).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let tokenA: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string, body?: unknown) =>
  app.request(`/api/v1${path}`, { method, headers: { Authorization: `Bearer ${tokenA}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });

describe.skipIf(!hasSupabase)("F9 word group endpoints", () => {
  beforeAll(async () => {
    a = await createTestUser();
    tokenA = (await a.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    await a?.remove();
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/vocab/groups")).status).toBe(401);
  });

  it("list → group → complete → list again", async () => {
    const list = await json(await call("GET", "/ielts/vocab/groups"));
    expect(list.next.slug).toBe(list.groups[0].slug);
    expect((await json(await call("GET", "/ielts/vocab/next-group"))).slug).toBe(list.next.slug);
    const group = await json(await call("GET", `/ielts/vocab/groups/${list.next.slug}`));
    expect(group.words.length).toBeGreaterThanOrEqual(6);
    const done = await call("POST", `/ielts/vocab/groups/${list.next.slug}/complete`, { firstTryCorrect: 4, questions: 5 });
    expect(done.status).toBe(201);
    expect(await json(done)).toMatchObject({ xp: 25, words: group.words.length });
    expect((await json(await call("GET", "/ielts/vocab/groups"))).doneCount).toBe(1);
  });

  it("validates input and answers 404 for unknown things", async () => {
    expect((await call("POST", "/ielts/vocab/groups/b2-general-root-pend-hang/complete", { firstTryCorrect: -1, questions: 5 })).status).toBe(400);
    expect((await call("GET", "/ielts/vocab/groups/nope")).status).toBe(404);
    expect((await call("GET", "/ielts/vocab/roots/nope")).status).toBe(404);
    expect((await call("GET", "/ielts/vocab/entries/zzzznotaword")).status).toBe(404);
    const root = await json(await call("GET", "/ielts/vocab/roots/pend"));
    expect(root.words).toHaveLength(14);
    const entry = await json(await call("GET", "/ielts/vocab/entries/suspend"));
    expect(entry.group.slug).toMatch(/pend/);
  });
});
