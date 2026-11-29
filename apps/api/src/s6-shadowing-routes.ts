// S6 shadowing routes (F1 library, F2 player). Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import {
  USER_AUDIO_MAX_BYTES,
  USER_AUDIO_MAX_SECONDS,
  USER_AUDIO_MAX_SENTENCES,
  USER_AUDIO_TYPES,
  addUserAudio,
  deleteUserAudio,
  getShadowing,
  listShadowing,
  scoreShadowSentence,
  splitTranscript,
  startUserAudioUpload,
} from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

const lessonId = z.string().regex(/^(dc|sp|us)-[0-9a-zA-Z-]{1,80}$/);

async function jsonBody(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

export function mountShadowing(app: Hono<Env>) {
  app.get("/ielts/shadowing", async (c) => c.json({ items: await listShadowing(c.get("user")) }));
  app.get("/ielts/shadowing/:id", async (c) => c.json(await getShadowing(c.get("user"), lessonId.parse(c.req.param("id")))));
  // Q28: the learner's own audio, in two steps (the browser puts the file straight into Storage; see startUserAudioUpload).
  app.post("/ielts/shadowing/upload", async (c) => {
    const input = z.object({ mimeType: z.string().max(60), size: z.number().int().min(1).max(USER_AUDIO_MAX_BYTES, "Audio over 15 MB") }).parse(await jsonBody(c.req));
    if (!USER_AUDIO_TYPES[input.mimeType]) throw new ApiError("validation_error", "Audio must be mp3, m4a, wav, ogg or webm");
    return c.json(await startUserAudioUpload(c.get("user"), input.mimeType), 201);
  });
  app.post("/ielts/shadowing", async (c) => {
    const input = z
      .object({
        title: z.string().trim().min(1).max(80),
        transcript: z.string().trim().min(1).max(30_000),
        durationSeconds: z.number().min(1).max(USER_AUDIO_MAX_SECONDS, "Audio over 10 minutes"),
        path: z.string().max(200),
      })
      .parse(await jsonBody(c.req));
    const count = splitTranscript(input.transcript).length;
    if (!count || count > USER_AUDIO_MAX_SENTENCES) throw new ApiError("validation_error", `Transcript needs 1 to ${USER_AUDIO_MAX_SENTENCES} sentences`);
    return c.json(await addUserAudio(c.get("user"), input), 201);
  });
  app.delete("/ielts/shadowing/:id", async (c) => {
    const id = lessonId.parse(c.req.param("id"));
    if (!id.startsWith("us-")) throw new ApiError("validation_error", "Only your own lessons can be deleted");
    await deleteUserAudio(c.get("user"), id);
    return c.json({ ok: true });
  });
  // `said` is what speech to text heard (POST /ielts/speaking/transcribe); the server scores it and pays XP.
  app.post("/ielts/shadowing/:id/score", async (c) => {
    const input = z.object({ index: z.number().int().min(0).max(500), said: z.string().max(2000) }).parse(await jsonBody(c.req));
    return c.json(await scoreShadowSentence(c.get("user"), lessonId.parse(c.req.param("id")), input.index, input.said));
  });
}
