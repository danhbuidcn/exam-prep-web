// F8: pronunciation path. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import {
  answerPronunciationItem,
  finishPronunciationAttempt,
  nextPronunciationStep,
  readPronunciationPath,
  readPronunciationStep,
  sayPronunciationItem,
  startPronunciationAttempt,
} from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

const MAX_AUDIO = 5 * 1024 * 1024;
const code = z.string().regex(/^s[0-7]-([1-9]|10)$/, "Step code is s<unit>-<step>");
const uuid = z.string().uuid();
const index = z.number().int().min(0).max(20);
const answer = z.union([
  z.string().max(80),
  z.number().int().min(0).max(40),
  z.array(z.number().int().min(0).max(40)).max(40),
  z.array(z.string().max(10)).max(10),
  z.object({ skip: z.literal(true) }),
]);

async function body(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

export function mountPronunciation(app: Hono<Env>) {
  app.get("/ielts/pronunciation", async (c) => c.json(await readPronunciationPath(c.get("user"))));
  app.get("/ielts/pronunciation/next", async (c) => c.json(await nextPronunciationStep(c.get("user"))));
  app.get("/ielts/pronunciation/steps/:code", async (c) => c.json(await readPronunciationStep(c.get("user"), code.parse(c.req.param("code")))));
  app.post("/ielts/pronunciation/steps/:code/attempts", async (c) => c.json(await startPronunciationAttempt(c.get("user"), code.parse(c.req.param("code"))), 201));

  app.post("/ielts/pronunciation/attempts/:id/answer", async (c) => {
    const input = z.object({ index, value: answer }).parse(await body(c.req));
    return c.json(await answerPronunciationItem(c.get("user"), uuid.parse(c.req.param("id")), input));
  });

  // Multipart: audio (webm/ogg/mp4/wav, ≤ 5 MB) + index + durationMs.
  app.post("/ielts/pronunciation/attempts/:id/say", async (c) => {
    let form: Record<string, unknown>;
    try {
      form = await c.req.parseBody();
    } catch {
      throw new ApiError("validation_error", "Body must be multipart form data");
    }
    const file = form.audio;
    if (!file || typeof file !== "object" || !("arrayBuffer" in file)) throw new ApiError("validation_error", "audio is required");
    const blob = file as Blob;
    if (blob.size > MAX_AUDIO) throw new ApiError("validation_error", "Audio over 5 MB");
    const input = {
      index: index.parse(Number(form.index)),
      audio: new Uint8Array(await blob.arrayBuffer()),
      mimeType: (blob.type || "audio/webm").split(";")[0],
      durationMs: Math.max(0, Math.min(30_000, Number(form.durationMs) || 0)),
    };
    return c.json(await sayPronunciationItem(c.get("user"), uuid.parse(c.req.param("id")), input));
  });

  app.post("/ielts/pronunciation/attempts/:id/finish", async (c) => c.json(await finishPronunciationAttempt(c.get("user"), uuid.parse(c.req.param("id")))));
}
