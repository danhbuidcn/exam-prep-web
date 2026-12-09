import type { Hono } from "hono";
import { z } from "zod";
import {
  finishPlacement,
  nextTestlet,
  readDashboardHeader,
  readPlanView,
  readPredictedBands,
  readResume,
  readStats,
  readTodayPlan,
  regeneratePlan,
  STATS_RANGES,
} from "@exam-prep/core";
import type { Env } from "../auth";
import { readJson } from "../request";
import { mountRoad } from "./road";

const answersSchema = z.record(
  z.string().max(100),
  z.object({ value: z.union([z.string().max(500), z.array(z.string().max(500)).max(10)]).optional() }),
);
const testletSchema = z.object({ ref: z.string().max(200), answers: answersSchema });
const doneSchema = z.array(testletSchema).max(3);
const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export function mountPlan(app: Hono<Env>) {
  app.post("/ielts/diagnostic/next", async (c) => {
    const input = z.object({ skill: z.enum(["reading", "listening"]), done: doneSchema }).parse(await readJson(c.req));
    return c.json(await nextTestlet(c.get("user"), input.skill, input.done));
  });
  app.post("/ielts/diagnostic/finish", async (c) => {
    const input = z.object({ reading: doneSchema, listening: doneSchema }).parse(await readJson(c.req));
    return c.json(await finishPlacement(c.get("user"), input), 201);
  });

  app.get("/ielts/bands", async (c) => c.json(await readPredictedBands(c.get("user"))));

  app.get("/ielts/plan/today", async (c) => c.json(await readTodayPlan(c.get("user"))));
  app.get("/ielts/plan", async (c) => {
    const day = c.req.query("day");
    return c.json(await readPlanView(c.get("user"), day && daySchema.safeParse(day).success ? day : undefined));
  });
  app.post("/ielts/plan/regenerate", async (c) => c.json(await regeneratePlan(c.get("user"))));

  mountRoad(app);

  app.get("/ielts/dashboard", async (c) => c.json(await readDashboardHeader(c.get("user"))));
  app.get("/ielts/resume", async (c) => c.json({ resume: await readResume(c.get("user")) }));

  app.get("/ielts/stats", async (c) => {
    const range = z.enum(STATS_RANGES).catch("month").parse(c.req.query("range"));
    return c.json(await readStats(c.get("user"), range));
  });
}
