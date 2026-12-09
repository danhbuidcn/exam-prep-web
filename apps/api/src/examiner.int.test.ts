import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let tok: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string, body?: unknown) =>
  app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

const SPOKEN = "I work in a small company and I like my job because my colleagues are very friendly.";

describe.skipIf(!hasSupabase)("AI speaking examiner endpoints", () => {
  const before = { provider: process.env.AI_PROVIDER, limit: process.env.AI_DAILY_LIMIT };
  beforeAll(async () => {
    process.env.AI_PROVIDER = "fake";
    a = await createTestUser();
    tok = (await a.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    process.env.AI_PROVIDER = before.provider;
    process.env.AI_DAILY_LIMIT = before.limit;
    await a?.remove();
  });

  it("needs a signed-in learner", async () => {
    expect((await app.request("/api/v1/ielts/speaking/exam/start")).status).toBe(401);
  });

  it("starts a full round in order Part 1 → 2 → 3 and a quick round of 3 questions", async () => {
    const full = await json(await call("GET", "/ielts/speaking/exam/start?mode=full"));
    const parts = full.questions.map((q: { part: number }) => q.part);
    expect(parts).toEqual([...parts].sort());
    expect(new Set(parts)).toEqual(new Set([1, 2, 3]));
    expect(full.questions.find((q: { part: number }) => q.part === 2)).toMatchObject({ prepSeconds: 60, speakSeconds: 120 });
    const quick = await json(await call("GET", `/ielts/speaking/exam/start?mode=quick&testId=${full.testId}`));
    expect(quick.questions.map((q: { part: number }) => q.part)).toEqual([1, 1, 3]);
    expect((await call("GET", "/ielts/speaking/exam/start?mode=huge")).status).toBe(400);
  });

  it("grades an answer, asks to speak again when it is too short, then sums the round", async () => {
    const ok = await json(
      await call("POST", "/ielts/speaking/exam/answer", { part: 1, question: "Do you work?", transcript: SPOKEN, durationMs: 9000 }),
    );
    expect(ok.status).toBe("done");
    expect(ok.result.overall).toBeGreaterThan(0);
    expect(ok.result.comment).toBeTruthy();
    expect(await json(await call("POST", "/ielts/speaking/exam/answer", { part: 1, question: "Do you work?", transcript: "yes" }))).toEqual(
      { status: "too_short" },
    );
    const done = await json(
      await call("POST", "/ielts/speaking/exam/finish", { answers: [{ part: 1, question: "Do you work?", result: ok.result }] }),
    );
    expect(done.overall).toBe(ok.result.overall);
    expect(done.answers).toHaveLength(1);
    expect((await call("POST", "/ielts/speaking/exam/finish", { answers: [] })).status).toBe(400);
  });

  it("a used-up daily limit is a plain quota answer, not an error", async () => {
    process.env.AI_DAILY_LIMIT = "0";
    const res = await call("POST", "/ielts/speaking/exam/answer", {
      part: 3,
      question: "Why do people travel?",
      transcript: `${SPOKEN} Also travel is good.`,
    });
    expect(res.status).toBe(200);
    expect(await json(res)).toEqual({ status: "quota", scope: "global" });
  });
});
