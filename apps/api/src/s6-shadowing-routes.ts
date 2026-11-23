// S6 shadowing routes (F1 library, F2 player). Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import { getShadowing, listShadowing, scoreShadowSentence } from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

const lessonId = z.string().regex(/^(dc|sp)-[0-9a-zA-Z-]{1,80}$/);

export function mountShadowing(app: Hono<Env>) {
  app.get("/ielts/shadowing", async (c) => c.json({ items: await listShadowing(c.get("user")) }));
  app.get("/ielts/shadowing/:id", async (c) => c.json(await getShadowing(c.get("user"), lessonId.parse(c.req.param("id")))));
  // `said` is what speech to text heard (POST /ielts/speaking/transcribe); the server scores it and pays XP.
  app.post("/ielts/shadowing/:id/score", async (c) => {
    let raw: unknown;
    try {
      raw = await c.req.json();
    } catch {
      throw new ApiError("validation_error", "Body must be JSON");
    }
    const input = z.object({ index: z.number().int().min(0).max(500), said: z.string().max(2000) }).parse(raw);
    return c.json(await scoreShadowSentence(c.get("user"), lessonId.parse(c.req.param("id")), input.index, input.said));
  });
}
