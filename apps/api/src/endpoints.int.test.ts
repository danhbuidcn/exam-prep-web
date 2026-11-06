// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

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
    const res = await call("POST", "/me/onboarding", tokenA, { program: "toeic", display_name: "An" });
    expect(res.status).toBe(200);
    const p = await json(res);
    expect(p.program).toBe("toeic");
    expect(p.onboarded_at).toBeTruthy();
  });

  it("GET /me/progress starts at zero", async () => {
    const res = await call("GET", "/me/progress", tokenA);
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ xp: 0, level: 1, streak: 0 });
  });

  it("POST /ai/run answers for a signed-in user", async () => {
    const res = await call("POST", "/ai/run", tokenA);
    expect(res.status).toBe(200);
    expect(await json(res)).toHaveProperty("ran");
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
