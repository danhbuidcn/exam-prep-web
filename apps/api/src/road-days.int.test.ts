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
    expect(today.pace).toMatchObject({ pace: 12, kind: "on", studyDay: 0, minimum: 1, doneToday: 0, reached: false });
    expect(today.items.length).toBeGreaterThan(0);
    for (const item of today.items) expect(item.href).toContain(`from=road&node=${item.key}`);
    expect(today.items[0].key).toBe("d1i1");
  });

  it("finishing the required items opens the next day at once (learn ahead) and reaches today's target", async () => {
    const today = await json(await call("GET", "/ielts/road/today"));
    let last;
    for (const item of today.items.filter((i: { required: boolean }) => i.required))
      last = await json(await call("POST", `/ielts/road/items/${item.key}/done`));
    expect(last).toMatchObject({ day: 1, reached: true, firstToday: true, streak: 1, dayDone: true, current: 2 });
    const again = await json(await call("GET", "/ielts/road/today"));
    expect(again).toMatchObject({ day: 2, reached: true, streak: 1 });
    expect(again.pace).toMatchObject({ pace: 12, kind: "on", doneToday: 1, minimum: 1, reached: true });
    expect((await json(await call("POST", `/ielts/road/items/${today.items[0].key}/done`))).alreadyDone).toBe(true);
  });

  it("a day after the open one is locked; unknown keys are 404", async () => {
    expect((await call("POST", "/ielts/road/items/d3i1/done")).status).toBe(409);
    expect((await call("POST", "/ielts/road/items/d999i1/done")).status).toBe(404);
  });

  it("lists 52 weeks with the current day marked", async () => {
    const days = await json(await call("GET", "/ielts/road/days"));
    expect(days).toMatchObject({ current: 2, total: 364, startDay: 1 });
    expect(days.weeks).toHaveLength(52);
    expect(days.weeks[0].days[0].state).toBe("done");
    expect(days.weeks[0].days[1].state).toBe("current");
    expect(days.weeks[0].days[2].state).toBe("locked");
  });

  it("draws the map: one unit's days, other units on request, bad units are 400", async () => {
    const map = await json(await call("GET", "/ielts/road/map"));
    expect(map).toMatchObject({ current: 2, unit: 1, currentUnit: 1, total: 364, finished: false, exam: { questions: 20, minutes: 10 } });
    expect(map.pace).toMatchObject({ pace: 12, kind: "on" });
    expect(map.units).toHaveLength(36);
    expect(map.days).toHaveLength(10);
    expect(map.days[0]).toMatchObject({ day: 1, state: "done", reached: true });
    expect(map.days[1].state).toBe("current");
    expect(map.days[2].state).toBe("locked");
    const other = await json(await call("GET", "/ielts/road/map?unit=14"));
    expect(other).toMatchObject({ unit: 14, currentUnit: 1 });
    expect(other.days.at(-1)).toMatchObject({ day: 141, kind: "milestone", milestone: 1 });
    expect((await call("GET", "/ielts/road/map?unit=37")).status).toBe(400);
    expect((await call("GET", "/ielts/road/map?unit=x")).status).toBe(400);
  });

  it("the pace screen lists 12 / 9 / 6 months and the learner can change it", async () => {
    const before = await json(await call("GET", "/ielts/road/pace"));
    expect(before.current).toBe(12);
    expect(before.choices.map((c: { pace: number }) => c.pace)).toEqual([12, 9, 6]);
    const dates = before.choices.map((c: { finishOn: string }) => c.finishOn);
    expect(dates[0] > dates[1] && dates[1] > dates[2]).toBe(true);
    expect(
      (
        await app.request("/api/v1/me", {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ road_pace: 7 }),
        })
      ).status,
    ).toBe(400);
    expect(
      (
        await app.request("/api/v1/me", {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ road_pace: 6 }),
        })
      ).status,
    ).toBe(200);
    expect((await json(await call("GET", "/ielts/road/pace"))).current).toBe(6);
    expect((await json(await call("GET", "/ielts/road/today"))).pace.pace).toBe(6);
  });

  describe("Thi vượt chặng", () => {
    const post = (path: string, body: unknown) =>
      app.request(`/api/v1${path}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

    it("only the unit being learned can be skipped", async () => {
      expect((await post("/ielts/road/exam", { unit: 5 })).status).toBe(409);
      expect((await post("/ielts/road/exam", { unit: 99 })).status).toBe(400);
    });

    it("a failed exam changes nothing; a retake has other questions; a pass marks the unit and opens the next one", async () => {
      const first = await json(await post("/ielts/road/exam", { unit: 1 }));
      expect(first.questions).toHaveLength(20);
      expect(first.minutes).toBe(10);
      const wrong = first.questions.map((q: { answer: number; options: string[] }) => (q.answer + 1) % q.options.length);
      const failed = await json(await post(`/ielts/road/exam/${first.id}/finish`, { picks: wrong }));
      expect(failed).toMatchObject({ passed: false, score: 0, total: 20, current: 2 });
      expect((await post(`/ielts/road/exam/${first.id}/finish`, { picks: wrong })).status).toBe(409);

      const second = await json(await post("/ielts/road/exam", { unit: 1 }));
      expect(second.questions.map((q: { id: string }) => q.id).join()).not.toBe(first.questions.map((q: { id: string }) => q.id).join());
      const right = second.questions.map((q: { answer: number }) => q.answer);
      const passed = await json(await post(`/ielts/road/exam/${second.id}/finish`, { picks: right }));
      expect(passed).toMatchObject({ passed: true, score: 20, percent: 100, current: 11 });

      const map = await json(await call("GET", "/ielts/road/map"));
      expect(map).toMatchObject({ current: 11, unit: 2, currentUnit: 2 });
      expect(map.units[0]).toMatchObject({ mastered: true, state: "past" });
      const unit1 = await json(await call("GET", "/ielts/road/map?unit=1"));
      expect(unit1.days.every((d: { mastered: boolean; done: number; items: unknown[] }) => d.mastered && d.done === d.items.length)).toBe(
        true,
      );
      expect((await json(await call("GET", "/ielts/road/today"))).day).toBe(11);
    });
  });
});
