import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

const hasContent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const LISTENING_ID = "6b7731ae-691d-496a-b20d-31f171a6727a";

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

describe.skipIf(!hasSupabase || !hasContent)("ielts endpoints", () => {
  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    [tokenA, tokenB] = await Promise.all([token(a), token(b)]);
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/tests")).status).toBe(401);
  });

  it("lists the sample tests, filtered by skill and module", async () => {
    const all = await json(await call("GET", "/ielts/tests", tokenA));
    expect(all.tests.filter((t: { series: string }) => t.series === "Bộ mẫu A")).toHaveLength(5);
    const reading = await json(await call("GET", "/ielts/tests?skill=reading&module=general", tokenA));
    expect(reading.tests.map((t: { title: string }) => t.title)).toEqual(["Reading General mẫu A · Test 3"]);
    expect(reading.tests[0].body).toBeUndefined();
    expect((await call("GET", "/ielts/tests?skill=writing", tokenA)).status).toBe(400);
  });

  it("start → test without answers → save → submit → result", async () => {
    const start = await call("POST", "/ielts/attempts", tokenA, { testId: LISTENING_ID, mode: "practice" });
    expect(start.status).toBe(201);
    const attempt = await json(start);

    const test = await json(await call("GET", `/ielts/attempts/${attempt.id}/test`, tokenA));
    expect(test.body.sections).toHaveLength(4);
    expect(test.body.sections[0].groups[0].questions[0].answers).toBeUndefined();

    const answers = { "ielts-l-a1-q1": { value: "Hargreaves" } };
    expect((await call("PUT", `/ielts/attempts/${attempt.id}`, tokenA, { answers, elapsedSeconds: 30 })).status).toBe(204);
    expect((await json(await call("GET", `/ielts/attempts/${attempt.id}`, tokenA))).answers).toEqual(answers);

    const submit = await call("POST", `/ielts/attempts/${attempt.id}/submit`, tokenA, { answers, elapsedSeconds: 60 });
    expect(submit.status).toBe(200);
    expect(await json(submit)).toMatchObject({ rawScore: 1, maxScore: 40, band: 3.5, bandIsFloor: true, xp: 40 });

    expect((await call("POST", `/ielts/attempts/${attempt.id}/submit`, tokenA, { answers, elapsedSeconds: 60 })).status).toBe(409);
    const result = await json(await call("GET", `/ielts/attempts/${attempt.id}/result`, tokenA));
    expect(result.test.body.sections[0].groups[0].questions[0].answers).toContain("Hargreaves");
    const history = await json(await call("GET", "/ielts/attempts", tokenA));
    expect(history.history[0]).toMatchObject({ id: attempt.id, raw_score: 1 });
  });

  it("another user gets 404 on someone else's attempt; bad bodies get 400", async () => {
    const mine = await json(await call("POST", "/ielts/attempts", tokenA, { testId: LISTENING_ID, mode: "drill", parts: [1] }));
    for (const [method, path] of [
      ["GET", ""],
      ["GET", "/test"],
      ["GET", "/result"],
      ["DELETE", ""],
    ] as const) {
      expect((await call(method, `/ielts/attempts/${mine.id}${path}`, tokenB)).status).toBe(404);
    }
    expect((await call("POST", "/ielts/attempts", tokenA, { testId: "nope", mode: "practice" })).status).toBe(400);
    expect((await call("POST", "/ielts/attempts", tokenA, { testId: crypto.randomUUID(), mode: "practice" })).status).toBe(404);
    expect((await call("PUT", `/ielts/attempts/${mine.id}`, tokenA, { answers: "x" })).status).toBe(400);
    expect((await call("DELETE", `/ielts/attempts/${mine.id}`, tokenA)).status).toBe(204);
  });

  it("error log lists wrong answers; the reason can be changed over the API", async () => {
    const start = await json(await call("POST", "/ielts/attempts", tokenB, { testId: LISTENING_ID, mode: "drill", parts: [1] }));
    await call("POST", `/ielts/attempts/${start.id}/submit`, tokenB, {
      answers: { "ielts-l-a1-q1": { value: "wrong" } },
      elapsedSeconds: 5,
    });
    const log = await json(await call("GET", "/ielts/error-log", tokenB));
    expect(log.items).toHaveLength(10);
    expect(log.items.find((i: { number: number }) => i.number === 1)).toMatchObject({ reason: "trap", auto: true });
    const put = await call("PUT", `/ielts/attempts/${start.id}/reason`, tokenB, { questionId: "ielts-l-a1-q1", reason: "paraphrase" });
    expect(put.status).toBe(204);
    const again = await json(await call("GET", "/ielts/error-log", tokenB));
    expect(again.items.find((i: { number: number }) => i.number === 1)).toMatchObject({ reason: "paraphrase", auto: false });
    expect((await call("PUT", `/ielts/attempts/${start.id}/reason`, tokenB, { questionId: "x", reason: "nope" })).status).toBe(400);
    expect((await call("PUT", `/ielts/attempts/${start.id}/reason`, tokenA, { questionId: "ielts-l-a1-q1", reason: "trap" })).status).toBe(
      404,
    );
  });

  it("exam mode over the API: start, section, submit, advance, result", async () => {
    const c2 = await createTestUser();
    const t2 = await token(c2);
    try {
      const series = await json(await call("GET", "/ielts/exam/series?module=academic", t2));
      expect(series.series.find((x: { series: string }) => x.series === "Bộ mẫu A")).toMatchObject({ missing: [] });
      const parent = await json(await call("POST", "/ielts/exam", t2, { series: "Bộ mẫu A", module: "academic" }));
      const state = await json(await call("GET", `/ielts/exam/${parent.id}`, t2));
      expect(state).toMatchObject({ section: "listening", sectionNumber: 1, finished: false });
      await call("POST", `/ielts/attempts/${state.openChild.id}/submit`, t2, { answers: {}, elapsedSeconds: 1 });
      const second = await json(await call("POST", `/ielts/exam/${parent.id}/section`, t2));
      expect(second.skill).toBe("reading");
      await call("POST", `/ielts/attempts/${second.id}/submit`, t2, { answers: {}, elapsedSeconds: 1 });
      const result = await json(await call("GET", `/ielts/exam/${parent.id}/result`, t2));
      expect(result).toMatchObject({ finished: true, overall: null });
      expect(result.sections).toHaveLength(2);
      expect((await call("GET", `/ielts/exam/${parent.id}`, tokenA)).status).toBe(404);
      expect((await call("POST", "/ielts/exam", t2, { series: "Bộ mẫu A", module: "x" })).status).toBe(400);
    } finally {
      await c2.remove();
    }
  });
});
