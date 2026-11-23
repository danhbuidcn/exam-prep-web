// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { admin, createTestUser, hasSupabase, type TestUser } from "./test-users";

const hasContent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let a: TestUser;
let b: TestUser;
let tokenA: string;
let tokenB: string;
const token = async (u: TestUser) => (await u.client.auth.getSession()).data.session!.access_token;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string, tok: string, body?: unknown) =>
  app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

describe.skipIf(!hasSupabase || !hasContent)("S5 endpoints", () => {
  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    [tokenA, tokenB] = await Promise.all([token(a), token(b)]);
    await admin().from("ielts_profiles").update({ minutes_per_day: 120, days_per_week: 6, target_overall: 7, current_band: null }).eq("user_id", a.id);
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/plan/today")).status).toBe(401);
  });

  it("bands default to 3.0 (estimated) and the pre-IELTS tier", async () => {
    const bands = await json(await call("GET", "/ielts/bands", tokenA));
    expect(bands).toMatchObject({ overall: 3, estimated: true, tier: "pre", target: 7 });
    expect(bands.r).toEqual({ band: 3, source: "default" });
  });

  it("today's plan is created once and always has tasks", async () => {
    const first = await json(await call("GET", "/ielts/plan/today", tokenA));
    expect(first.weekIndex).toBe(1);
    // A week first opened mid-week has nothing to make up from the days before.
    expect(first.makeup).toEqual([]);
    const second = await json(await call("GET", "/ielts/plan/today", tokenA));
    expect(second.required.map((i: { id: string }) => i.id)).toEqual(first.required.map((i: { id: string }) => i.id));
    const { count } = await admin().from("plans").select("id", { count: "exact", head: true }).eq("user_id", a.id);
    expect(count).toBe(1);
    // Rest days have no task; every other day has some.
    if (!first.rest) {
      expect(first.totalCount).toBeGreaterThan(0);
      expect(first.requiredMinutes).toBeGreaterThanOrEqual(96);
    }
  });

  it("plan view: week of 7 days, 4 milestones, feasibility", async () => {
    const view = await json(await call("GET", "/ielts/plan", tokenA));
    expect(view.week).toHaveLength(7);
    expect(view.milestones).toHaveLength(4);
    expect(view.totalWeeks).toBe(65);
    expect(["feasible", "ambitious", "very_ambitious"]).toContain(view.feasibility.label);
    expect(view.weeks).toHaveLength(65);
    const other = view.week.find((d: { isToday: boolean }) => !d.isToday).day;
    const picked = await json(await call("GET", `/ielts/plan?day=${other}`, tokenA));
    expect(picked.selectedDay).toBe(other);
  });

  it("regenerate keeps the plan of this week", async () => {
    const res = await call("POST", "/ielts/plan/regenerate", tokenA);
    expect(res.status).toBe(200);
    expect((await json(res)).weekIndex).toBe(1);
  });

  it("users only see their own plan", async () => {
    const { data } = await b.client.from("plan_items").select("id").eq("user_id", a.id);
    expect(data).toEqual([]);
    const other = await json(await call("GET", "/ielts/plan/today", tokenB));
    expect(other.weekIndex).toBe(1);
  });

  it("placement check: medium first, then finish saves one diagnostic attempt per skill", async () => {
    const next = await json(await call("POST", "/ielts/diagnostic/next", tokenA, { skill: "reading", done: [] }));
    if (next.status === "empty") return;
    expect(next).toMatchObject({ status: "testlet", level: "medium", index: 1, skill: "reading" });
    expect(next.section.groups[0].questions[0].answers).toBeUndefined();
    const res = await call("POST", "/ielts/diagnostic/finish", tokenA, { reading: [{ ref: next.ref, answers: {} }], listening: [] });
    expect(res.status).toBe(201);
    const outcome = await json(res);
    // All wrong at medium: 4.0 + 0 = 4.0.
    expect(outcome.reading.band).toBe(4);
    expect(outcome.listening).toBeNull();
    const header = await json(await call("GET", "/ielts/dashboard", tokenA));
    expect(header.hasPlacement).toBe(true);
    const { data } = await admin().from("attempts").select("mode, band").eq("user_id", a.id).eq("mode", "diagnostic");
    expect(data).toHaveLength(1);
    expect((await call("POST", "/ielts/diagnostic/next", tokenA, { skill: "writing", done: [] })).status).toBe(400);
  });

  it("stats: empty learner, range falls back to month", async () => {
    const stats = await json(await call("GET", "/ielts/stats?range=bad", tokenB));
    expect(stats.range).toBe("month");
    expect(stats.activity.heatmap).toHaveLength(84);
    expect(stats.recent?.total).toBe(0);
    expect(stats.xp).toMatchObject({ unit: "week", buckets: expect.any(Array) });
    expect(stats.xp.buckets).toHaveLength(5);
    expect(stats.ws).toEqual({ writing: { count: 0, average: null }, speaking: { count: 0, average: null } });
    expect(stats.mastery).toHaveLength(3);
    expect(stats.mastery[0].types[0].status).toBe("learning");
  });

  it("dashboard header and resume", async () => {
    const header = await json(await call("GET", "/ielts/dashboard", tokenB));
    expect(header).toMatchObject({ predicted: 3, hasPlacement: false, daysToExam: null });
    expect(await json(await call("GET", "/ielts/resume", tokenB))).toEqual({ resume: null });
  });
});
