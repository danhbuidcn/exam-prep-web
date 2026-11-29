// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

let user: TestUser;
let token: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string) => app.request(`/api/v1${path}`, { method, headers: { Authorization: `Bearer ${token}` } });

describe.skipIf(!hasSupabase)("Q11 road by day endpoints", () => {
  beforeAll(async () => {
    user = await createTestUser();
    token = (await user.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    await user?.remove();
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/road/today")).status).toBe(401);
  });

  it("a new learner gets day 1 with links back to the road", async () => {
    const today = await json(await call("GET", "/ielts/road/today"));
    expect(today).toMatchObject({ day: 1, total: 364, finished: false, reached: false, allDone: false, next: 0, streak: 0 });
    expect(today.items.length).toBeGreaterThan(0);
    for (const item of today.items) expect(item.href).toContain(`from=road&node=${item.key}`);
    expect(today.items[0].key).toBe("d1i1");
  });

  it("finishing the required items reaches the day, but the next day does not open the same date", async () => {
    const today = await json(await call("GET", "/ielts/road/today"));
    let last;
    for (const item of today.items.filter((i: { required: boolean }) => i.required)) last = await json(await call("POST", `/ielts/road/items/${item.key}/done`));
    expect(last).toMatchObject({ day: 1, reached: true, firstToday: true, streak: 1 });
    const again = await json(await call("GET", "/ielts/road/today"));
    expect(again).toMatchObject({ day: 1, reached: true, streak: 1 });
    expect((await json(await call("POST", `/ielts/road/items/${today.items[0].key}/done`))).alreadyDone).toBe(true);
  });

  it("a later day is locked; unknown keys are 404", async () => {
    expect((await call("POST", "/ielts/road/items/d2i1/done")).status).toBe(409);
    expect((await call("POST", "/ielts/road/items/d999i1/done")).status).toBe(404);
  });

  it("lists 52 weeks with the current day marked", async () => {
    const days = await json(await call("GET", "/ielts/road/days"));
    expect(days).toMatchObject({ current: 1, total: 364, startDay: 1 });
    expect(days.weeks).toHaveLength(52);
    expect(days.weeks[0].days[0].state).toBe("current");
    expect(days.weeks[0].days[1].state).toBe("locked");
  });

  it("draws the map: one unit's days, other units on request, bad units are 400", async () => {
    const map = await json(await call("GET", "/ielts/road/map"));
    expect(map).toMatchObject({ current: 1, unit: 1, currentUnit: 1, total: 364, finished: false });
    expect(map.units).toHaveLength(36);
    expect(map.days).toHaveLength(10);
    expect(map.days[0]).toMatchObject({ day: 1, state: "current", reached: true });
    expect(map.days[1].state).toBe("locked");
    const other = await json(await call("GET", "/ielts/road/map?unit=14"));
    expect(other).toMatchObject({ unit: 14, currentUnit: 1 });
    expect(other.days.at(-1)).toMatchObject({ day: 141, kind: "milestone", milestone: 1 });
    expect((await call("GET", "/ielts/road/map?unit=37")).status).toBe(400);
    expect((await call("GET", "/ielts/road/map?unit=x")).status).toBe(400);
  });
});
