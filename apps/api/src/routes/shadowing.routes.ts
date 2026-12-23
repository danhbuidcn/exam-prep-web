import { AppError } from "@exam-prep/shared";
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
  getTopic,
  listTopics,
  saveLessonProgress,
  TOPIC_STEPS,
  scoreShadowSentence,
  splitTranscript,
  startUserAudioUpload,
} from "@exam-prep/core";
import type { Env } from "../middleware/auth";
import { readJson } from "../http/request";

const topicId = z.string().uuid();
const lessonId = z.string().regex(/^(dc|dt|sp|us)-[0-9a-zA-Z-]{1,80}$/);

export function mountShadowing(app: Hono<Env>) {
  app.get("/ielts/shadowing", async (c) => c.json({ items: await listShadowing(c.get("user")) }));
  app.get("/ielts/topics", async (c) => c.json(await listTopics(c.get("user"))));
  app.get("/ielts/topics/:id", async (c) => c.json(await getTopic(c.get("user"), topicId.parse(c.req.param("id")))));
  app.put("/ielts/topics/:id/lessons/:n", async (c) => {
    const input = z
      .object({
        step: z.enum(TOPIC_STEPS as [string, ...string[]]),
        answers: z.array(z.number().int().min(0).max(3).nullable()).max(6),
        completed: z.boolean(),
      })
      .parse(await readJson(c.req));
    const lesson = z.coerce.number().int().min(0).max(2).parse(c.req.param("n"));
    return c.json(
      await saveLessonProgress(c.get("user"), topicId.parse(c.req.param("id")), lesson, input as Parameters<typeof saveLessonProgress>[3]),
    );
  });
  app.get("/ielts/shadowing/:id", async (c) => c.json(await getShadowing(c.get("user"), lessonId.parse(c.req.param("id")))));
  app.post("/ielts/shadowing/upload", async (c) => {
    const input = z
      .object({ mimeType: z.string().max(60), size: z.number().int().min(1).max(USER_AUDIO_MAX_BYTES, "Audio over 15 MB") })
      .parse(await readJson(c.req));
    if (!USER_AUDIO_TYPES[input.mimeType]) throw new AppError("audio_format_not_supported");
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
      .parse(await readJson(c.req));
    const count = splitTranscript(input.transcript).length;
    if (!count || count > USER_AUDIO_MAX_SENTENCES) throw new AppError("transcript_sentence_count", { max: USER_AUDIO_MAX_SENTENCES });
    return c.json(await addUserAudio(c.get("user"), input), 201);
  });
  app.delete("/ielts/shadowing/:id", async (c) => {
    const id = lessonId.parse(c.req.param("id"));
    if (!id.startsWith("us-")) throw new AppError("delete_only_own_lessons");
    await deleteUserAudio(c.get("user"), id);
    return c.json({ ok: true });
  });
  app.post("/ielts/shadowing/:id/score", async (c) => {
    const input = z.object({ index: z.number().int().min(0).max(500), said: z.string().max(2000) }).parse(await readJson(c.req));
    return c.json(await scoreShadowSentence(c.get("user"), lessonId.parse(c.req.param("id")), input.index, input.said));
  });
}
