import type { Hono } from "hono";
import { z } from "zod";
import { aiAvailable, checkLessonAnswer, finishLesson } from "@exam-prep/core";
import type { Env } from "../middleware/auth";
import { readJson } from "../http/request";

const checkSchema = z.object({
  code: z.string().min(1).max(60),
  exerciseId: z.string().min(1).max(60),
  answer: z.string().trim().min(1).max(600),
});

export function mountLesson(app: Hono<Env>) {
  app.post("/ielts/lessons/check", async (c) => {
    const input = checkSchema.parse(await readJson(c.req));
    if (!aiAvailable()) return c.json({ status: "unavailable" });
    return c.json(await checkLessonAnswer(c.get("user"), input));
  });
  app.post("/ielts/lessons/:code/done", async (c) => c.json(await finishLesson(c.get("user"), c.req.param("code"))));
}
