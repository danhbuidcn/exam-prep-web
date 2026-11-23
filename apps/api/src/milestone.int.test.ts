// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { admin, createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let tokenA: string;
const token = async (u: TestUser) => (await u.client.auth.getSession()).data.session!.access_token;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string, tok: string) => app.request(`/api/v1${path}`, { method, headers: { Authorization: `Bearer ${tok}` } });

type Step = { no: number; type: string; state: string; items: { id: string; kind: string; done: boolean; href: string | null }[] };

/** Finishes every open step of the current road unit through the API, up to (not including) a milestone check. */
async function finishUnit(key: string) {
  for (let guard = 0; guard < 12; guard++) {
    const unit = await json(await call("GET", `/ielts/road/units/${key}`, tokenA));
    const step = (unit.steps as Step[]).find((s) => s.state === "current");
    if (!step) return;
    const open = step.items.filter((i) => !i.done && i.kind !== "milestone_check");
    if (!open.length) return;
    for (const item of open) expect((await call("POST", `/ielts/road/items/${item.id}/done`, tokenA)).status).toBe(200);
  }
}

async function finishExam() {
  const { error } = await admin()
    .from("attempts")
    .insert({ user_id: a.id, program: "ielts", mode: "exam", status: "submitted", submitted_at: new Date(Date.now() + 1000).toISOString() });
  if (error) throw error;
}

// Each test walks a whole unit through the API.
describe.skipIf(!hasSupabase)("F11 milestone check", { timeout: 30_000 }, () => {
  beforeAll(async () => {
    a = await createTestUser();
    tokenA = await token(a);
    // Start at unit 12 (foundation), placement skipped: one unit before the trophy of milestone 1.
    await admin().from("ielts_profiles").update({ road_start_unit: 12, target_overall: 7 }).eq("user_id", a.id);
    await call("POST", "/ielts/road/skip-diagnostic", tokenA);
  });
  afterAll(async () => {
    await a?.remove();
  });

  it("is locked until the 10 steps of unit 12 are done, then the trophy is the current step", async () => {
    const before = await json(await call("GET", "/ielts/road/milestones/1", tokenA));
    expect(before).toMatchObject({ m: 1, unit: 12, nextUnit: 13, state: "locked", attempt: 1, last: null, examHref: "/ielts/exam" });
    expect(before.live).toMatchObject({ target: 5, floor: 4.5, wordsNeeded: 2500, words: 0, passed: false });
    expect((await call("POST", "/ielts/road/milestones/1/check", tokenA)).status).toBe(409);

    await finishUnit("12");
    const road = await json(await call("GET", "/ielts/road", tokenA));
    expect(road.current.key).toBe("12");
    const trophy = (road.current.steps as Step[]).at(-1)!;
    expect(trophy).toMatchObject({ type: "milestone", milestone: 1, state: "current" });
    expect(trophy.items).toEqual([expect.objectContaining({ id: "m1c1", kind: "milestone_check", href: "/ielts/plan/milestone/1" })]);
    // The check item is finished by the check, not by a take screen.
    expect((await call("POST", "/ielts/road/items/m1c1/done", tokenA)).status).toBe(409);
  });

  it("needs an exam-mode test finished after the trophy opened", async () => {
    const ready = await json(await call("GET", "/ielts/road/milestones/1", tokenA));
    expect(ready).toMatchObject({ state: "ready", examDone: false, checkKey: "m1c1" });
    expect((await call("POST", "/ielts/road/milestones/1/check", tokenA)).status).toBe(409);
    await finishExam();
    expect(await json(await call("GET", "/ielts/road/milestones/1", tokenA))).toMatchObject({ state: "ready", examDone: true });
  });

  it("a failed check is saved, inserts a retry unit after unit 12 and moves the road there", async () => {
    const res = await call("POST", "/ielts/road/milestones/1/check", tokenA);
    expect(res.status).toBe(200);
    const { view, road } = await json(res);
    expect(view.last).toMatchObject({ attempt: 1, passed: false, words: 0, wordsNeeded: 2500, wordsMissing: 2500 });
    expect(view.last.focus.words).toBe(true);
    expect(view).toMatchObject({ state: "locked", attempt: 2, retry: { r: 1, stepsDone: 0 } });
    expect(road).toMatchObject({ key: "m1c1", stepComplete: true, opened: { retryOf: 1, index: 1 } });
    expect((await call("POST", "/ielts/road/milestones/1/check", tokenA)).status).toBe(409);

    const map = await json(await call("GET", "/ielts/road", tokenA));
    expect(map.current.key).toBe("m1r1");
    expect(map.header.retrying).toBe(true);
    const keys = map.units.map((u: { key: string }) => u.key);
    expect(keys.slice(keys.indexOf("12"), keys.indexOf("12") + 3)).toEqual(["12", "m1r1", "13"]);
    expect(map.units.find((u: { key: string }) => u.key === "m1r1")).toMatchObject({ index: 12, state: "current", retry: { m: 1, r: 1 } });
    const unit12 = await json(await call("GET", "/ielts/road/units/12", tokenA));
    expect(unit12.steps.at(-1)).toMatchObject({ type: "milestone", state: "done", redo: true });
    const { data } = await admin().from("road_milestone_checks").select("milestone, attempt, passed").eq("user_id", a.id);
    expect(data).toEqual([{ milestone: 1, attempt: 1, passed: false }]);
  });

  it("the retry unit ends with the check again; a second miss inserts another retry unit", async () => {
    await finishUnit("m1r1");
    const retry = await json(await call("GET", "/ielts/road/units/m1r1", tokenA));
    const last = (retry.steps as Step[]).at(-1)!;
    expect(last).toMatchObject({ type: "check", retryOf: 1, state: "current" });
    expect(last.items.find((i) => i.kind === "milestone_check")).toMatchObject({ id: "m1r1s10i2", href: "/ielts/plan/milestone/1" });

    const ready = await json(await call("GET", "/ielts/road/milestones/1", tokenA));
    // The exam taken before the retry unit does not count again.
    expect(ready).toMatchObject({ state: "ready", attempt: 2, examDone: false, checkKey: "m1r1s10i2" });
    await finishExam();

    const { view, road } = await json(await call("POST", "/ielts/road/milestones/1/check", tokenA));
    expect(view.last).toMatchObject({ attempt: 2, passed: false });
    expect(view).toMatchObject({ attempt: 3, retry: { r: 2 } });
    expect(road.opened).toMatchObject({ retryOf: 1, index: 1 });
    expect((await json(await call("GET", "/ielts/road", tokenA))).current.key).toBe("m1r2");
  });

  it("passing the 3 conditions opens unit 13 and the next milestone", async () => {
    await finishUnit("m1r2");
    // Meet the 3 conditions: a band of 6 and 2,500 learned words (FSRS Review cards).
    await admin().from("ielts_profiles").update({ current_band: 6 }).eq("user_id", a.id);
    const words = await admin()
      .from("user_words")
      .insert(Array.from({ length: 2500 }, (_, i) => ({ user_id: a.id, custom_text: `milestone-word-${i}`, source: "manual" })))
      .select("id");
    if (words.error) throw words.error;
    const cards = await admin().from("srs_cards").insert(words.data.map((w) => ({ user_id: a.id, user_word_id: w.id, direction: "recognition", state: "review" })));
    if (cards.error) throw cards.error;
    expect((await json(await call("GET", "/ielts/road/milestones/1", tokenA))).live.words).toBe(2500);
    await finishExam();

    const { view, road } = await json(await call("POST", "/ielts/road/milestones/1/check", tokenA));
    expect(view).toMatchObject({ state: "passed", last: { attempt: 3, passed: true } });
    expect(road.opened).toMatchObject({ no: 121, index: 1, retryOf: null });
    const map = await json(await call("GET", "/ielts/road", tokenA));
    expect(map.current.key).toBe("13");
    expect(map.header).toMatchObject({ milestone: 2, retrying: false });
    expect(map.milestones[0]).toMatchObject({ m: 1, passed: true });
    const unit12 = await json(await call("GET", "/ielts/road/units/12", tokenA));
    expect(unit12.steps.at(-1)).toMatchObject({ type: "milestone", state: "done", redo: false });
  });
});
