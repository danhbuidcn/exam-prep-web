// S6 lessons routes. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import { aiAvailable, checkLessonAnswer, finishLesson } from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

const checkSchema = z.object({
  code: z.string().min(1).max(60),
  exerciseId: z.string().min(1).max(60),
  answer: z.string().trim().min(1).max(600),
});

export function mountLessons(app: Hono<Env>) {
  // `open` exercise: one AI check. Answers `{ status: "done", result: { ok, feedback_vi, better } }` or `{ status: "unavailable" | "quota" | "timeout" | "failed" }`.
  app.post("/ielts/lessons/check", async (c) => {
    let json: unknown;
    try {
      json = await c.req.json();
    } catch {
      throw new ApiError("validation_error", "Body must be JSON");
    }
    const input = checkSchema.parse(json);
    if (!aiAvailable()) return c.json({ status: "unavailable" });
    return c.json(await checkLessonAnswer(c.get("user"), input));
  });
  // First finish of a lesson: +30 XP once.
  app.post("/ielts/lessons/:code/done", async (c) => c.json(await finishLesson(c.get("user"), c.req.param("code"))));
}
