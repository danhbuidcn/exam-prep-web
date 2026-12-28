import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clearPronunciationCache, correctAnswer, hasContentDb, type PronItem } from "@exam-prep/core";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

const unit0 = JSON.parse(readFileSync(path.resolve(__dirname, "../../../content/pronunciation/units/unit-0.json"), "utf8")) as {
  steps: { items: PronItem[] }[];
};
let a: TestUser;
let b: TestUser;
let tokenA: string;
let tokenB: string;
const token = async (u: TestUser) => (await u.client.auth.getSession()).data.session!.access_token;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, url: string, tok: string, payload?: unknown) =>
  app.request(`/api/v1${url}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, ...(payload ? { "Content-Type": "application/json" } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });

describe.skipIf(!hasSupabase || !hasContentDb)("F8 pronunciation endpoints", () => {
  beforeAll(async () => {
    clearPronunciationCache();
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    [tokenA, tokenB] = await Promise.all([token(a), token(b)]);
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/pronunciation")).status).toBe(401);
  });

  it("a new learner starts at unit 0, step 1; later steps are not passed yet but open to practise", async () => {
    const view = await json(await call("GET", "/ielts/pronunciation", tokenA));
    expect(view.current).toBe("s0-1");
    expect(view.units).toHaveLength(8);
    expect(view.units[0]).toMatchObject({ no: 0, available: true, stepCount: 7, done: 0 });
    expect(view.header).toMatchObject({ unitNo: 0, stepNo: 1, stepTotal: 7, stepsDone: 0, unitsDone: 0 });
    expect(view.header.stepsTotal).toBeGreaterThanOrEqual(60);
    expect(view.steps[1].state).toBe("locked");
    expect(view.mistakes.count).toBe(0);
    expect(await json(await call("GET", "/ielts/pronunciation/next", tokenA))).toEqual({ code: "s0-1" });
    expect((await call("POST", "/ielts/pronunciation/steps/s0-2/attempts", tokenA)).status).toBe(201);
    expect((await call("GET", "/ielts/pronunciation/steps/s9-1", tokenA)).status).toBe(400);
    expect((await call("GET", "/ielts/pronunciation/steps/s7-9", tokenA)).status).toBe(404);
  });

  it("the step shows rule cards; a run gets items without answers", async () => {
    const step = await json(await call("GET", "/ielts/pronunciation/steps/s0-1", tokenA));
    expect(step).toMatchObject({ code: "s0-1", kind: "learn", state: "current", next: { code: "s0-2" } });
    expect(step.cards.length).toBeGreaterThanOrEqual(2);
    expect(step.cards[0].examples[0]).toHaveProperty("audioUrl");
    const run = await json(await call("POST", "/ielts/pronunciation/steps/s0-1/attempts", tokenA));
    expect(run.items).toHaveLength(unit0.steps[0].items.length);
    for (const item of run.items) {
      expect(item.answer).toBeUndefined();
      expect(item.why).toBeUndefined();
    }
  });

  it("first answers score; 7/8 passes, opens the next step and logs the mistake", async () => {
    const run = await json(await call("POST", "/ielts/pronunciation/steps/s0-1/attempts", tokenA));
    const items = unit0.steps[0].items;
    const wrong = await json(await call("POST", `/ielts/pronunciation/attempts/${run.id}/answer`, tokenA, { index: 0, value: "4" }));
    expect(wrong).toMatchObject({ correct: false, first: true });
    expect(wrong.item.why).toBeTruthy();
    const redo = await json(
      await call("POST", `/ielts/pronunciation/attempts/${run.id}/answer`, tokenA, { index: 0, value: correctAnswer(items[0]) }),
    );
    expect(redo).toMatchObject({ correct: true, first: false });
    for (let i = 1; i < items.length; i++) {
      const res = await json(
        await call("POST", `/ielts/pronunciation/attempts/${run.id}/answer`, tokenA, { index: i, value: correctAnswer(items[i]) }),
      );
      expect(res.correct, `item ${i}`).toBe(true);
    }
    expect((await call("POST", `/ielts/pronunciation/attempts/${run.id}/answer`, tokenB, { index: 1, value: "3" })).status).toBe(404);
    const result = await json(await call("POST", `/ielts/pronunciation/attempts/${run.id}/finish`, tokenA));
    expect(result).toMatchObject({
      code: "s0-1",
      percent: 88,
      passed: true,
      correct: 7,
      counted: 8,
      opened: { code: "s0-2" },
      unitDone: null,
    });
    expect(result.wrong).toHaveLength(1);
    expect(result.wrong[0]).toMatchObject({ index: 0, label: "cat" });
    expect(await json(await call("POST", `/ielts/pronunciation/attempts/${run.id}/finish`, tokenA))).toMatchObject({
      percent: 88,
      passed: true,
    });

    const view = await json(await call("GET", "/ielts/pronunciation", tokenA));
    expect(view.current).toBe("s0-2");
    expect(view.steps[0]).toMatchObject({ state: "done", best: 88, last: 88 });
    expect(view.header).toMatchObject({ stepNo: 2, stepsDone: 1 });
    expect(view.mistakes).toEqual({ count: 1, labels: ["cat"] });
  });

  it("reopening a passed step returns the saved result to its owner only", async () => {
    const saved = await call("GET", "/ielts/pronunciation/steps/s0-1/result", tokenA);
    expect(await json(saved)).toMatchObject({ code: "s0-1", percent: 88, passed: true, wrong: [{ index: 0, label: "cat" }] });
    expect(await json(await call("GET", "/ielts/pronunciation/steps/s0-1/result", tokenB))).toBeNull();
  });

  it("a failed run keeps the step current with its percent; a later right answer fixes the mistake", async () => {
    const run = await json(await call("POST", "/ielts/pronunciation/steps/s0-2/attempts", tokenA));
    const fail = await json(await call("POST", `/ielts/pronunciation/attempts/${run.id}/finish`, tokenA));
    expect(fail).toMatchObject({ percent: 0, passed: false, opened: null });
    expect(fail.wrong).toHaveLength(run.items.length);
    const view = await json(await call("GET", "/ielts/pronunciation", tokenA));
    expect(view.current).toBe("s0-2");
    expect(view.steps[1]).toMatchObject({ state: "current", last: 0 });

    const again = await json(await call("POST", "/ielts/pronunciation/steps/s0-1/attempts", tokenA));
    const items = unit0.steps[0].items;
    for (let i = 0; i < items.length; i++)
      await call("POST", `/ielts/pronunciation/attempts/${again.id}/answer`, tokenA, { index: i, value: correctAnswer(items[i]) });
    expect(await json(await call("POST", `/ielts/pronunciation/attempts/${again.id}/finish`, tokenA))).toMatchObject({
      percent: 100,
      opened: null,
    });
    const after = await json(await call("GET", "/ielts/pronunciation", tokenA));
    expect(after.steps[0]).toMatchObject({ best: 100, last: 100 });
    expect(after.mistakes.labels).not.toContain("cat");
  });

  it("a say recording needs a say item", async () => {
    const run = await json(await call("POST", "/ielts/pronunciation/steps/s0-1/attempts", tokenB));
    const form = new FormData();
    form.append("audio", new Blob([new Uint8Array(10)], { type: "audio/webm" }), "a.webm");
    form.append("index", "0");
    const res = await app.request(`/api/v1/ielts/pronunciation/attempts/${run.id}/say`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenB}` },
      body: form,
    });
    expect(res.status).toBe(409);
  });
});
