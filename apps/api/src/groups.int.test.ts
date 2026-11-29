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

describe.skipIf(!hasSupabase)("L1/L2 paged group and root lists", () => {
  let user: TestUser;
  let token: string;
  const get = async (path: string) => (await (await app.request(`/api/v1${path}`, { headers: { Authorization: `Bearer ${token}` } })).json()) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  beforeAll(async () => {
    user = await createTestUser();
    token = (await user.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    await user?.remove();
  });

  it("cuts groups into pages with a total and facets", async () => {
    const first = await get("/ielts/vocab/group-list");
    expect(first.size).toBe(12);
    expect(first.items).toHaveLength(12);
    expect(first.total).toBeGreaterThan(12);
    expect(first.facets.type.all).toBe(first.total);
    const second = await get("/ielts/vocab/group-list?page=2");
    expect(second.page).toBe(2);
    expect(second.items[0].slug).not.toBe(first.items[0].slug);
  });

  it("filters by type and searches titles without accents", async () => {
    const roots = await get("/ielts/vocab/group-list?type=root&size=100");
    expect(roots.items.every((g: { type: string }) => g.type === "root")).toBe(true);
    const search = await get("/ielts/vocab/group-list?q=" + encodeURIComponent("suspend"));
    expect(search.total).toBeGreaterThan(0); // found through the word inside the group
    expect((await get("/ielts/vocab/group-list?q=zzzzqqqq")).total).toBe(0);
    expect((await get("/ielts/vocab/group-list?type=bogus")).total).toBe(first_total(await get("/ielts/vocab/group-list")));
  });

  it("pages roots that have written groups", async () => {
    const roots = await get("/ielts/vocab/root-list");
    expect(roots.items.length).toBeLessThanOrEqual(12);
    expect(roots.items.every((r: { groupsTotal: number }) => r.groupsTotal > 0)).toBe(true);
    const pend = await get("/ielts/vocab/root-list?q=pend");
    expect(pend.items.some((r: { slug: string }) => r.slug === "pend")).toBe(true);
  });
});

const first_total = (list: { total: number }) => list.total;

describe.skipIf(!hasSupabase)("L4 my words list", () => {
  let user: TestUser;
  let token: string;
  beforeAll(async () => {
    user = await createTestUser();
    token = (await user.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    await user?.remove();
  });
  it("searches, filters and pages my words", async () => {
    const call2 = (path: string) => app.request(`/api/v1${path}`, { headers: { Authorization: `Bearer ${token}` } });
    for (let i = 1; i <= 35; i++) {
      await app.request("/api/v1/ielts/vocab/words", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "word", text: `mine-word-${i}`, meaning: `nghĩa số ${i}`, source: i % 2 ? "manual" : "dictation" }),
      });
    }
    const res = await call2("/ielts/vocab/words");
    expect(res.status).toBe(200);
    const first = (await res.json()) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(first.total).toBe(35);
    expect(first.words).toHaveLength(30);
    const rest2 = (await (await call2("/ielts/vocab/words?offset=30")).json()) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(rest2.words).toHaveLength(5);
    const found = (await (await call2("/ielts/vocab/words?q=nghia%20so%203")).json()) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(found.filteredTotal).toBeGreaterThanOrEqual(1);
    expect(found.filteredTotal).toBeLessThan(35);
    const dictation = (await (await call2("/ielts/vocab/words?source=dictation")).json()) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(dictation.filteredTotal).toBe(17);
  });
});
