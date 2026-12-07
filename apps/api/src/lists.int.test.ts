// @vitest-environment node
// Needs local Supabase with the seeded sample content. Contract: docs/specs/design/lists.md (q, filter keys, page/size or offset/limit, total, facets).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

let user: TestUser;
let token: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const get = async (path: string) => app.request(`/api/v1${path}`, { headers: { Authorization: `Bearer ${token}` } });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const body = async (path: string) => (await (await get(path)).json()) as any;

describe.skipIf(!hasSupabase)("long-list endpoints", () => {
  beforeAll(async () => {
    user = await createTestUser();
    token = (await user.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    await user?.remove();
  });

  it("tests: pages, searches, ignores unknown filters, rejects a bad skill", async () => {
    const first = await body("/ielts/test-list?skill=reading&module=academic&size=1");
    expect(first).toMatchObject({ total: 10, page: 1, size: 1 });
    expect(first.items).toHaveLength(1);
    const second = await body("/ielts/test-list?skill=reading&module=academic&size=1&page=2");
    expect(second.items[0].id).not.toBe(first.items[0].id);
    expect((await body("/ielts/test-list?skill=reading&module=academic&q=" + encodeURIComponent("Test 2"))).total).toBe(2);
    expect((await body("/ielts/test-list?skill=reading&module=academic&series=nope")).total).toBe(10);
    expect(first.facets.series.all).toBe(10);
    expect((await get("/ielts/test-list?skill=writing")).status).toBe(400);
  });

  it("history and error log are empty lists for a new user", async () => {
    expect(await body("/ielts/history")).toMatchObject({ total: 0, items: [] });
    const log = await body("/ielts/error-log");
    expect(log.items).toEqual([]);
    expect(log.list).toMatchObject({ total: 0, page: 1, size: 10 });
  });

  it("dictation: level filter and pages", async () => {
    const all = await body("/ielts/dictation-list");
    expect(all.size).toBe(12);
    expect(all.items.length).toBeLessThanOrEqual(12);
    const a1 = await body("/ielts/dictation-list?level=A1&size=4&page=3");
    expect(a1.total).toBe(10);
    expect(a1.items).toHaveLength(2);
    expect((await body("/ielts/dictation-list?q=market")).total).toBeGreaterThan(0);
  });

  it("grammar: topic list rides on the overview; mistakes list is empty", async () => {
    const overview = await body("/ielts/grammar?tier=a1a2&size=5");
    expect(overview.list.size).toBe(5);
    expect(overview.list.items.every((x: { tier: string }) => x.tier === "a1a2")).toBe(true);
    expect((await body("/ielts/grammar?q=present")).list.total).toBeGreaterThan(0);
    expect(await body("/ielts/grammar/mistake-list")).toMatchObject({ total: 0, totalAll: 0, items: [] });
  });

  it("vocabulary: collocations and phrasal verbs", async () => {
    const colloc = await body("/ielts/vocab/collocation-list?size=5");
    expect(colloc.items).toHaveLength(5);
    expect(colloc.total).toBeGreaterThan(5);
    const topic = colloc.items[0].topic;
    expect((await body(`/ielts/vocab/collocation-list?topic=${topic}`)).items.every((x: { topic: string }) => x.topic === topic)).toBe(true);
    const phrasal = await body("/ielts/vocab/phrasal-list?type=separable&size=3");
    expect(phrasal.items.every((x: { type: string }) => x.type === "separable")).toBe(true);
  });

  it("writing, speaking, feedback and samples", async () => {
    const writing = await body("/ielts/writing/tests?module=academic&size=3");
    expect(writing.list.size).toBe(3);
    expect(writing.list.items.length).toBeLessThanOrEqual(3);
    expect(writing.tests.length).toBeGreaterThanOrEqual(writing.list.total);
    const speaking = await body("/ielts/speaking/tests?size=2&page=2");
    expect(speaking.list.page).toBe(2);
    expect(await body("/ielts/feedback")).toMatchObject({ total: 0, size: 10 });
    const samples = await body("/ielts/sample-list?skill=s&size=2");
    expect(samples.items).toHaveLength(2);
    expect(samples.total).toBeGreaterThan(2);
  });
});
