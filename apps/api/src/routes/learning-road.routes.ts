import { AppError } from "@exam-prep/shared";
import type { Hono } from "hono";
import {
  finishUnitExam,
  isDayItemKey,
  isRoadItemDone,
  markDayItemDone,
  markRoadItemDone,
  readPaceChoices,
  readRoadDays,
  readRoadMap,
  readRoadToday,
  readMilestone,
  readRoad,
  readRoadUnit,
  runMilestoneCheck,
  skipDiagnostic,
  startUnitExam,
} from "@exam-prep/core";
import type { Env } from "../middleware/auth";

const UNIT_KEY = /^(\d{1,2}|m[1-4]r\d{1,2})$/;

function milestoneOf(value: string): number {
  const m = Number(value);
  if (!Number.isInteger(m)) throw new AppError("invalid_milestone_number");
  return m;
}

export function mountLearningRoad(app: Hono<Env>) {
  app.get("/ielts/road/today", async (c) => c.json(await readRoadToday(c.get("user"))));
  app.get("/ielts/road/pace", async (c) => c.json(await readPaceChoices(c.get("user"))));
  app.get("/ielts/road/days", async (c) => c.json(await readRoadDays(c.get("user"))));
  app.get("/ielts/road/map", async (c) => {
    const raw = c.req.query("unit");
    const unit = raw == null ? null : Number(raw);
    if (unit != null && (!Number.isInteger(unit) || unit < 1 || unit > 36)) throw new AppError("invalid_unit_number");
    return c.json(await readRoadMap(c.get("user"), unit));
  });

  app.post("/ielts/road/exam", async (c) => {
    const { unit } = (await c.req.json().catch(() => ({}))) as { unit?: unknown };
    if (typeof unit !== "number" || !Number.isInteger(unit) || unit < 1 || unit > 36) throw new AppError("invalid_unit_number");
    return c.json(await startUnitExam(c.get("user"), unit));
  });
  app.post("/ielts/road/exam/:id/finish", async (c) => {
    const { picks } = (await c.req.json().catch(() => ({}))) as { picks?: unknown };
    if (!Array.isArray(picks) || picks.length > 40 || picks.some((p) => p !== null && !Number.isInteger(p)))
      throw new AppError("invalid_picks");
    return c.json(await finishUnitExam(c.get("user"), c.req.param("id"), picks as (number | null)[]));
  });

  app.get("/ielts/road", async (c) => c.json(await readRoad(c.get("user"))));

  app.get("/ielts/road/units/:key", async (c) => {
    const key = c.req.param("key");
    if (!UNIT_KEY.test(key)) throw new AppError("invalid_unit_key");
    return c.json(await readRoadUnit(c.get("user"), key));
  });

  app.get("/ielts/road/items/:key/done", async (c) => c.json({ done: await isRoadItemDone(c.get("user"), c.req.param("key")) }));

  app.post("/ielts/road/items/:key/done", async (c) => {
    const key = c.req.param("key");
    return c.json(isDayItemKey(key) ? await markDayItemDone(c.get("user"), key) : await markRoadItemDone(c.get("user"), key));
  });

  app.post("/ielts/road/skip-diagnostic", async (c) => {
    await skipDiagnostic(c.get("user"));
    return c.body(null, 204);
  });

  app.get("/ielts/road/milestones/:m", async (c) => c.json(await readMilestone(c.get("user"), milestoneOf(c.req.param("m")))));
  app.post("/ielts/road/milestones/:m/check", async (c) => c.json(await runMilestoneCheck(c.get("user"), milestoneOf(c.req.param("m")))));
}
