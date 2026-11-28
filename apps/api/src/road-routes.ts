// F11: the learning road and its milestone checks. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { isDayItemKey, markDayItemDone, markRoadItemDone, readRoadDays, readRoadToday, readMilestone, readRoad, readRoadUnit, runMilestoneCheck, skipDiagnostic } from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

/** `13` (one of the 46 units) or `m1r2` (retry unit 2 of milestone 1). */
const UNIT_KEY = /^(\d{1,2}|m[1-4]r\d{1,2})$/;

function milestoneOf(value: string): number {
  const m = Number(value);
  if (!Number.isInteger(m)) throw new ApiError("validation_error", "Milestone must be a whole number");
  return m;
}

export function mountRoad(app: Hono<Env>) {
  // Q11: the 0 -> 7.0 road by day.
  app.get("/ielts/road/today", async (c) => c.json(await readRoadToday(c.get("user"))));
  app.get("/ielts/road/days", async (c) => c.json(await readRoadDays(c.get("user"))));

  app.get("/ielts/road", async (c) => c.json(await readRoad(c.get("user"))));

  app.get("/ielts/road/units/:key", async (c) => {
    const key = c.req.param("key");
    if (!UNIT_KEY.test(key)) throw new ApiError("validation_error", "Unit must be a number or a retry unit key");
    return c.json(await readRoadUnit(c.get("user"), key));
  });

  // The result screen of a take screen opened with ?from=road&node=<key> reports the item finished.
  app.post("/ielts/road/items/:key/done", async (c) => {
    const key = c.req.param("key");
    return c.json(isDayItemKey(key) ? await markDayItemDone(c.get("user"), key) : await markRoadItemDone(c.get("user"), key));
  });

  app.post("/ielts/road/skip-diagnostic", async (c) => {
    await skipDiagnostic(c.get("user"));
    return c.body(null, 204);
  });

  // Kiểm tra mốc: the 3 conditions now, the latest result, whether the check can be graded.
  app.get("/ielts/road/milestones/:m", async (c) => c.json(await readMilestone(c.get("user"), milestoneOf(c.req.param("m")))));
  app.post("/ielts/road/milestones/:m/check", async (c) => c.json(await runMilestoneCheck(c.get("user"), milestoneOf(c.req.param("m")))));
}
