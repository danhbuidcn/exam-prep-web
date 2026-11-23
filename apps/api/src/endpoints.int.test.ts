// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { admin, createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let b: TestUser;
let tokenA: string;
let tokenB: string;

async function token(u: TestUser) {
  const { data } = await u.client.auth.getSession();
  return data.session!.access_token;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;

function call(method: string, path: string, tok: string, body?: unknown) {
  return app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe.skipIf(!hasSupabase)("app-version", () => {
  it("is public and returns the version row", async () => {
    const res = await app.request("/api/v1/app-version");
    expect(res.status).toBe(200);
    const body = await json(res);
    expect(typeof body.latestVersion).toBe("string");
    expect(typeof body.minVersionCode).toBe("number");
    expect("updateUrl" in body).toBe(true);
  });
});

describe.skipIf(!hasSupabase)("endpoints", () => {
  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    [tokenA, tokenB] = await Promise.all([token(a), token(b)]);
  });

  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("bad token → 401", async () => {
    const res = await call("GET", "/me", "not-a-token");
    expect(res.status).toBe(401);
    expect((await json(res)).error.code).toBe("unauthorized");
  });

  it("GET /me returns own profile", async () => {
    const res = await call("GET", "/me", tokenA);
    expect(res.status).toBe(200);
    expect((await json(res)).user_id).toBe(a.id);
  });

  it("PATCH /me saves, and rejects bad data with 400", async () => {
    const ok = await call("PATCH", "/me", tokenA, { minutes_per_day: 90 });
    expect(ok.status).toBe(200);
    expect((await json(ok)).minutes_per_day).toBe(90);

    const bad = await call("PATCH", "/me", tokenA, { minutes_per_day: 5 });
    expect(bad.status).toBe(400);
    expect((await json(bad)).error.code).toBe("validation_error");
  });

  it("PATCH /me with non-JSON body → 400", async () => {
    const res = await app.request("/api/v1/me", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenA}` },
      body: "oops",
    });
    expect(res.status).toBe(400);
  });

  it("POST /me/onboarding saves answers and sets onboarded_at", async () => {
    const res = await call("POST", "/me/onboarding", tokenA, {
      program: "toeic",
      display_name: "An",
      purpose: "work",
      exam_experience: "mock",
      difficulties: ["writing", "time"],
      reminder_time: "21:30",
    });
    expect(res.status).toBe(200);
    const p = await json(res);
    expect(p.program).toBe("toeic");
    expect(p.onboarded_at).toBeTruthy();
    expect(p.purpose).toBe("work");
    expect(p.difficulties).toEqual(["writing", "time"]);
    expect(p.reminder_time.slice(0, 5)).toBe("21:30");
    const bad = await call("POST", "/me/onboarding", tokenA, { reminder_time: "23:00" });
    expect(bad.status).toBe(400);
  });

  it("GET /me/progress starts at zero", async () => {
    const res = await call("GET", "/me/progress", tokenA);
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ xp: 0, level: 1, streak: 0, goal: { xpToday: 0, goalXp: expect.any(Number), met: false } });
  });

  it("GET /me/notifications lists today's reminders; POST /me/notifications/read marks stored notes read", async () => {
    const res = await call("GET", "/me/notifications", tokenA);
    expect(res.status).toBe(200);
    const body = (await json(res)) as { today: string; items: { kind: string; group: number }[] };
    expect(body.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.items.every((i) => [0, 1, 2].includes(i.group))).toBe(true);
    expect((await call("POST", "/me/notifications/read", tokenA)).status).toBe(204);
  });

  it("POST /ai/run answers for a signed-in user", async () => {
    const res = await call("POST", "/ai/run", tokenA);
    expect(res.status).toBe(200);
    expect(await json(res)).toHaveProperty("ran");
  });

  it("POST/GET /me/consents add rows and report the newest per kind", async () => {
    expect(await json(await call("GET", "/me/consents", tokenA))).toEqual({ terms: null, voice: null });
    expect((await call("POST", "/me/consents", tokenA, { kind: "terms", granted: true })).status).toBe(201);
    await call("POST", "/me/consents", tokenA, { kind: "voice", granted: true });
    const after = await json(await call("POST", "/me/consents", tokenA, { kind: "voice", granted: false }));
    expect(after.terms.granted).toBe(true);
    expect(after.terms.policy_version).toBeTruthy();
    expect(after.voice.granted).toBe(false);
    const me = await json(await call("GET", "/me", tokenA));
    expect(me.send_audio_to_ai).toBe(false);
    await call("POST", "/me/consents", tokenA, { kind: "voice", granted: true });
    expect((await json(await call("GET", "/me", tokenA))).send_audio_to_ai).toBe(true);
  });

  it("consents: bad body → 400, no token → 401, B never sees A's rows", async () => {
    expect((await call("POST", "/me/consents", tokenA, { kind: "marketing", granted: true })).status).toBe(400);
    expect((await call("POST", "/me/consents", tokenA, { kind: "terms", granted: "yes" })).status).toBe(400);
    expect((await call("POST", "/me/consents", tokenA, { kind: "terms", granted: true, policy_version: 5 })).status).toBe(400);
    expect((await call("GET", "/me/consents", "bad")).status).toBe(401);
    expect(await json(await call("GET", "/me/consents", tokenB))).toEqual({ terms: null, voice: null });
  });

  it("GET /me/ai-usage returns used and limit", async () => {
    expect(await json(await call("GET", "/me/ai-usage", tokenA))).toEqual({ used: 0, limit: 80 });
    expect((await call("GET", "/me/ai-usage", "bad")).status).toBe(401);
  });

  it("DELETE /me removes the account and its rows; other users stay", async () => {
    const c = await createTestUser();
    const tokenC = await token(c);
    await call("POST", "/me/consents", tokenC, { kind: "terms", granted: true });
    expect((await call("DELETE", "/me", "bad")).status).toBe(401);
    expect((await call("DELETE", "/me", tokenC)).status).toBe(204);
    expect((await admin().from("profiles").select("id").eq("user_id", c.id)).data).toEqual([]);
    expect((await admin().from("consents").select("id").eq("user_id", c.id)).data).toEqual([]);
    expect((await admin().auth.admin.getUserById(c.id)).data.user).toBeNull();
    expect((await call("GET", "/me", tokenA)).status).toBe(200);
  });

  it("user A's changes never show in user B's data", async () => {
    await call("PATCH", "/me", tokenA, { display_name: "Alice" });
    const res = await call("GET", "/me", tokenB);
    const p = await json(res);
    expect(p.user_id).toBe(b.id);
    expect(p.display_name).not.toBe("Alice");
    expect(p.onboarded_at).toBeNull();
  });
});
