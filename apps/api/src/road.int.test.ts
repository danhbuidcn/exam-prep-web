// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { admin, createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let b: TestUser;
let c: TestUser;
let tokenA: string;
let tokenB: string;
let tokenC: string;
const token = async (u: TestUser) => (await u.client.auth.getSession()).data.session!.access_token;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string, tok: string) => app.request(`/api/v1${path}`, { method, headers: { Authorization: `Bearer ${tok}` } });

describe.skipIf(!hasSupabase)("F11 road endpoints", () => {
  beforeAll(async () => {
    [a, b, c] = await Promise.all([createTestUser(), createTestUser(), createTestUser()]);
    [tokenA, tokenB, tokenC] = await Promise.all([token(a), token(b), token(c)]);
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove(), c?.remove()]);
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/road")).status).toBe(401);
  });

  it("a new learner starts at unit 1, step 1, with the placement check offered", async () => {
    const road = await json(await call("GET", "/ielts/road", tokenA));
    expect(road.current.index).toBe(1);
    expect(road.units).toHaveLength(46);
    expect(road.header).toMatchObject({ unit: 1, units: 46, streak: 0, todayDone: 0, milestone: 1 });
    expect(road.diagnostic).toBe(true);
    const [first, second] = road.current.steps;
    expect(first).toMatchObject({ no: 1, state: "current", done: 0 });
    expect(first.items[0]).toMatchObject({ kind: "diagnostic", id: "diag" });
    expect(second.state).toBe("locked");
    expect(second.items.every((i: { href: string | null }) => i.href === null)).toBe(true);
    for (const item of first.items) expect(item.href).toContain("from=road&node=");
    expect(road.milestones.map((m: { unit: number }) => m.unit)).toEqual([12, 28, 37, 46]);
  });

  it("a locked step cannot be finished; an unknown key is 404", async () => {
    expect((await call("POST", "/ielts/road/items/u1s2i1/done", tokenA)).status).toBe(409);
    expect((await call("POST", "/ielts/road/items/u1s1i9/done", tokenA)).status).toBe(404);
    expect((await call("POST", "/ielts/road/items/whatever/done", tokenA)).status).toBe(404);
  });

  it("finishing every item opens the next step and starts the day streak", async () => {
    await call("POST", "/ielts/road/skip-diagnostic", tokenA);
    let road = await json(await call("GET", "/ielts/road", tokenA));
    expect(road.diagnostic).toBe(false);
    const keys: string[] = road.current.steps[0].items.map((i: { id: string }) => i.id);
    expect(keys.length).toBeGreaterThanOrEqual(2);

    const first = await json(await call("POST", `/ielts/road/items/${keys[0]}/done`, tokenA));
    expect(first).toMatchObject({ step: { no: 1, type: "learn" }, stepDone: 1, stepComplete: false, opened: null, firstToday: true, alreadyDone: false, streak: 1 });
    const again = await json(await call("POST", `/ielts/road/items/${keys[0]}/done`, tokenA));
    expect(again).toMatchObject({ alreadyDone: true, firstToday: false, stepDone: 1 });

    let last = again;
    for (const key of keys.slice(1)) last = await json(await call("POST", `/ielts/road/items/${key}/done`, tokenA));
    expect(last).toMatchObject({ stepComplete: true, opened: { no: 2, index: 2 }, firstToday: false, streak: 1 });

    road = await json(await call("GET", "/ielts/road", tokenA));
    expect(road.current.steps.slice(0, 3).map((s: { state: string }) => s.state)).toEqual(["done", "current", "locked"]);
    expect(road.header).toMatchObject({ todayDone: keys.length, streak: 1 });
    expect(road.header.last7.at(-1)).toBe(true);
    expect(road.units[0]).toMatchObject({ state: "current", stepsDone: 1 });
  });

  it("the placement check counts as the first item of step 1 and is not counted as a study day", async () => {
    const done = await json(await call("POST", "/ielts/road/items/diag/done", tokenC));
    expect(done).toMatchObject({ key: "diag", step: { no: 1 }, stepDone: 1, firstToday: false, streak: 0 });
    const road = await json(await call("GET", "/ielts/road", tokenC));
    expect(road.diagnostic).toBe(false);
    expect(road.header).toMatchObject({ todayDone: 0, streak: 0 });
    expect(await json(await call("POST", "/ielts/road/items/diag/done", tokenC))).toMatchObject({ alreadyDone: true, stepDone: 1 });
  });

  it("progress belongs to its owner", async () => {
    const road = await json(await call("GET", "/ielts/road", tokenB));
    expect(road.current.steps[0].state).toBe("current");
    expect(road.header.todayDone).toBe(0);
    const { data } = await b.client.from("road_item_progress").select("item_key");
    expect(data).toEqual([]);
  });

  it("other units: past ones are done, future ones locked with no links", async () => {
    await admin().from("ielts_profiles").update({ road_start_unit: 5 }).eq("user_id", b.id);
    const past = await json(await call("GET", "/ielts/road/units/2", tokenB));
    expect(past.steps.every((s: { state: string }) => s.state === "done")).toBe(true);
    const future = await json(await call("GET", "/ielts/road/units/8", tokenB));
    expect(future.steps.every((s: { state: string; items: { href: string | null }[] }) => s.state === "locked" && s.items.every((i) => i.href === null))).toBe(true);
    expect((await call("GET", "/ielts/road/units/47", tokenB)).status).toBe(404);
    expect((await call("GET", "/ielts/road/units/x", tokenB)).status).toBe(400);
    const road = await json(await call("GET", "/ielts/road", tokenB));
    expect(road.current.index).toBe(5);
  });

  it("a known level picks the start unit of its tier once", async () => {
    await admin().from("ielts_profiles").update({ current_band: 5.5, road_start_unit: null }).eq("user_id", a.id);
    // `a` already progressed in unit 1; a persisted start unit follows the band.
    const road = await json(await call("GET", "/ielts/road", tokenA));
    expect(road.current.index).toBe(13);
    const { data } = await admin().from("ielts_profiles").select("road_start_unit").eq("user_id", a.id).single();
    expect(data?.road_start_unit).toBe(13);
  });
});
