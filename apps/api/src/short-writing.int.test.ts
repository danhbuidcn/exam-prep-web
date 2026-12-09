import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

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
    headers: { Authorization: `Bearer ${tok}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

const SENTENCES =
  "Last weekend I go to the beach with my family. We swam in the warm sea and ate fresh seafood. In the evening we watched a long film at home.";

describe.skipIf(!hasSupabase)("F9 short writing endpoints", () => {
  const before = process.env.AI_PROVIDER;
  beforeAll(async () => {
    process.env.AI_PROVIDER = "fake";
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    [tokenA, tokenB] = await Promise.all([token(a), token(b)]);
  });
  afterAll(async () => {
    process.env.AI_PROVIDER = before;
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("opens a sentence draft for unit 4, resumes it, and keeps it private", async () => {
    const res = await call("POST", "/ielts/writing/short", tokenA, { unit: 4 });
    expect(res.status).toBe(200);
    const draft = await json(res);
    expect(draft).toMatchObject({
      mode: "sentence",
      unit: 4,
      variant: 0,
      grammar: "simple-tenses",
      topic: "health",
      state: "draft",
      text: "",
    });
    const again = await json(await call("POST", "/ielts/writing/short", tokenA, { unit: 4 }));
    expect(again.id).toBe(draft.id);
    expect((await call("GET", `/ielts/writing/short/${draft.id}`, tokenB)).status).toBe(404);
    expect((await call("POST", "/ielts/writing/short", tokenA, { unit: 2 })).status).toBe(400);
  });

  it("saves, refuses a too short submit, then grades sentence by sentence", async () => {
    const draft = await json(await call("POST", "/ielts/writing/short", tokenA, { unit: 4 }));
    const saved = await call("PUT", `/ielts/writing/short/${draft.id}/draft`, tokenA, { text: "I went home." });
    expect(saved.status).toBe(200);
    expect((await json(await call("GET", `/ielts/writing/short/${draft.id}`, tokenA))).text).toBe("I went home.");
    expect((await call("POST", `/ielts/writing/short/${draft.id}/submit`, tokenA, { text: "I went home. It was fun." })).status).toBe(409);

    let view = await json(await call("POST", `/ielts/writing/short/${draft.id}/submit`, tokenA, { text: SENTENCES }));
    for (let i = 0; i < 5 && view.state === "grading"; i++)
      view = await json(await call("POST", `/ielts/writing/short/${draft.id}/refresh`, tokenA));
    expect(view.state).toBe("done");
    expect(view.result.sentences).toHaveLength(3);
    expect(view.result.score).toBeGreaterThanOrEqual(0);
    expect(view.result.score).toBeLessThanOrEqual(10);
    for (const s of view.result.sentences) for (const f of s.fixes) expect(s.text).toContain(f.from);
    expect((await call("POST", `/ielts/writing/short/${draft.id}/submit`, tokenA, { text: SENTENCES })).status).toBe(409);
  });

  it("the next draft of the unit uses the other prompt; fresh replaces an open draft", async () => {
    const next = await json(await call("POST", "/ielts/writing/short", tokenA, { unit: 4 }));
    expect(next.variant).toBe(1);
    const fresh = await json(await call("POST", "/ielts/writing/short", tokenA, { unit: 4, fresh: true }));
    expect(fresh.id).not.toBe(next.id);
    expect((await call("GET", `/ielts/writing/short/${next.id}`, tokenA)).status).toBe(404);
  });

  it("a paragraph unit opens in paragraph mode", async () => {
    const draft = await json(await call("POST", "/ielts/writing/short", tokenB, { unit: 9 }));
    expect(draft).toMatchObject({ mode: "paragraph", grammar: "relative", topic: "media" });
  });
});
