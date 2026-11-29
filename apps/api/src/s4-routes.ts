// S4 routes: Writing, Speaking, Impromptu, feedback, rewrite cards. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import {
  aiQuota,
  answerAudioUrl,
  checkRewrite,
  checkVocabCard,
  discardWriting,
  feedbackSamples,
  finishSpeaking,
  impromptuHistory,
  listFeedback,
  listSpeaking,
  listWriting,
  listWsMistakes,
  openShortWriting,
  refreshShortWriting,
  regradeShortWriting,
  saveShortWritingDraft,
  shortWritingResult,
  submitShortWriting,
  refreshSpeaking,
  refreshWriting,
  regradeSpeaking,
  regradeWriting,
  revealRewrite,
  rewriteCards,
  saveAnswer,
  saveWritingDraft,
  skipAnswer,
  speakingForTaking,
  speakingResult,
  spinImpromptu,
  startImpromptu,
  startSpeaking,
  startWriting,
  submitWriting,
  transcribeOnce,
  writingForTaking,
  writingResult,
} from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

async function body(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

const uuid = z.string().uuid();
const MAX_AUDIO = 20 * 1024 * 1024;

/** Reads a multipart answer: audio file (optional when silent) + numbers. */
async function audioForm(req: { parseBody(): Promise<Record<string, unknown>> }) {
  let form: Record<string, unknown>;
  try {
    form = await req.parseBody();
  } catch {
    throw new ApiError("validation_error", "Body must be multipart form data");
  }
  const file = form.audio;
  let audio: Uint8Array | null = null;
  let mimeType = "audio/webm";
  if (file && typeof file === "object" && "arrayBuffer" in file) {
    const blob = file as Blob;
    if (blob.size > MAX_AUDIO) throw new ApiError("validation_error", "Audio over 20 MB");
    audio = new Uint8Array(await blob.arrayBuffer());
    mimeType = (blob.type || mimeType).split(";")[0];
  }
  const durationMs = Math.max(0, Math.min(10 * 60_000, Number(form.durationMs) || 0));
  return { form, audio, mimeType, durationMs };
}

export function mountS4(app: Hono<Env>) {
  app.get("/ielts/ws/quota", async (c) => c.json(await aiQuota(c.get("user"))));

  // ---- Writing (F1–F3) ----
  app.get("/ielts/writing/tests", async (c) => {
    const module = c.req.query("module") === "general" ? "general" : "academic";
    return c.json(await listWriting(c.get("user"), module, c.req.query()));
  });
  app.post("/ielts/writing/attempts", async (c) => {
    const input = z.object({ testId: uuid, tasks: z.array(z.number().int().min(1).max(2)).min(1).max(2) }).parse(await body(c.req));
    return c.json(await startWriting(c.get("user"), input), 201);
  });
  app.get("/ielts/writing/attempts/:id", async (c) => c.json(await writingForTaking(c.get("user"), uuid.parse(c.req.param("id")))));
  app.put("/ielts/writing/attempts/:id/draft", async (c) => {
    const input = z.object({ task: z.number().int().min(1).max(2), text: z.string().max(20000), elapsedSeconds: z.number().int().min(0).max(86400) }).parse(await body(c.req));
    return c.json(await saveWritingDraft(c.get("user"), uuid.parse(c.req.param("id")), input));
  });
  app.post("/ielts/writing/attempts/:id/submit", async (c) => {
    const input = z.object({ texts: z.record(z.string(), z.string().max(20000)), elapsedSeconds: z.number().int().min(0).max(86400) }).parse(await body(c.req));
    return c.json(await submitWriting(c.get("user"), uuid.parse(c.req.param("id")), input));
  });
  app.delete("/ielts/writing/attempts/:id", async (c) => {
    await discardWriting(c.get("user"), uuid.parse(c.req.param("id")));
    return c.body(null, 204);
  });
  app.get("/ielts/writing/attempts/:id/result", async (c) => c.json(await writingResult(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/writing/attempts/:id/refresh", async (c) => c.json(await refreshWriting(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/writing/attempts/:id/regrade", async (c) => {
    const { task } = z.object({ task: z.number().int().min(1).max(2) }).parse(await body(c.req));
    return c.json(await regradeWriting(c.get("user"), uuid.parse(c.req.param("id")), task));
  });

  // ---- Short writing (F9): sentences / paragraph of the foundation tier ----
  app.post("/ielts/writing/short", async (c) => {
    const input = z.object({ unit: z.number().int().min(3).max(12), fresh: z.boolean().optional() }).parse(await body(c.req));
    return c.json(await openShortWriting(c.get("user"), input.unit, { fresh: input.fresh }));
  });
  app.get("/ielts/writing/short/:id", async (c) => c.json(await shortWritingResult(c.get("user"), uuid.parse(c.req.param("id")))));
  app.put("/ielts/writing/short/:id/draft", async (c) => {
    const input = z.object({ text: z.string().max(5000) }).parse(await body(c.req));
    return c.json(await saveShortWritingDraft(c.get("user"), uuid.parse(c.req.param("id")), input));
  });
  app.post("/ielts/writing/short/:id/submit", async (c) => {
    const input = z.object({ text: z.string().max(5000) }).parse(await body(c.req));
    return c.json(await submitShortWriting(c.get("user"), uuid.parse(c.req.param("id")), input));
  });
  app.post("/ielts/writing/short/:id/refresh", async (c) => c.json(await refreshShortWriting(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/writing/short/:id/regrade", async (c) => c.json(await regradeShortWriting(c.get("user"), uuid.parse(c.req.param("id")))));

  // ---- Speaking (F1, F4, F5) ----
  app.get("/ielts/speaking/tests", async (c) => c.json(await listSpeaking(c.get("user"), c.req.query())));
  app.post("/ielts/speaking/attempts", async (c) => {
    const input = z.object({ testId: uuid, parts: z.array(z.number().int().min(1).max(3)).min(1).max(3) }).parse(await body(c.req));
    return c.json(await startSpeaking(c.get("user"), input), 201);
  });
  app.get("/ielts/speaking/attempts/:id", async (c) => c.json(await speakingForTaking(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/speaking/attempts/:id/answers", async (c) => {
    const { form, audio, mimeType, durationMs } = await audioForm(c.req);
    const index = z.coerce.number().int().min(0).max(100).parse(form.index);
    const silent = form.silent === "true" || form.silent === "1";
    if (!silent && !audio) throw new ApiError("validation_error", "audio is required");
    return c.json(await saveAnswer(c.get("user"), uuid.parse(c.req.param("id")), { index, durationMs, silent, audio, mimeType }));
  });
  app.post("/ielts/speaking/attempts/:id/skip", async (c) => {
    const { index } = z.object({ index: z.number().int().min(0).max(100) }).parse(await body(c.req));
    return c.json(await skipAnswer(c.get("user"), uuid.parse(c.req.param("id")), index));
  });
  app.post("/ielts/speaking/attempts/:id/finish", async (c) => c.json(await finishSpeaking(c.get("user"), uuid.parse(c.req.param("id")))));
  app.get("/ielts/speaking/attempts/:id/result", async (c) => c.json(await speakingResult(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/speaking/attempts/:id/refresh", async (c) => c.json(await refreshSpeaking(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/speaking/attempts/:id/regrade", async (c) => c.json(await regradeSpeaking(c.get("user"), uuid.parse(c.req.param("id")))));
  app.get("/ielts/speaking/attempts/:id/audio/:index", async (c) => {
    const index = z.coerce.number().int().min(0).parse(c.req.param("index"));
    return c.json({ url: await answerAudioUrl(c.get("user"), uuid.parse(c.req.param("id")), index) });
  });
  // F6 "Nói lại cả câu": speech to text only, nothing stored.
  app.post("/ielts/speaking/transcribe", async (c) => {
    const { audio, mimeType, durationMs } = await audioForm(c.req);
    if (!audio) throw new ApiError("validation_error", "audio is required");
    if (durationMs > 46_000) throw new ApiError("validation_error", "At most 45 seconds");
    return c.json(await transcribeOnce(audio, mimeType, durationMs));
  });

  // ---- Impromptu (F7) ----
  app.get("/ielts/impromptu/spin", async (c) => {
    const part = z.coerce.number().int().min(1).max(3).parse(c.req.query("part") ?? "1");
    const category = c.req.query("category") || null;
    return c.json(await spinImpromptu(c.get("user"), { part, category }));
  });
  app.post("/ielts/impromptu/attempts", async (c) => {
    const { promptId } = z.object({ promptId: uuid }).parse(await body(c.req));
    return c.json(await startImpromptu(c.get("user"), promptId), 201);
  });
  app.get("/ielts/impromptu/history", async (c) => c.json({ items: await impromptuHistory(c.get("user")) }));

  // ---- Feedback (F6, F8) ----
  app.get("/ielts/feedback", async (c) => {
    const skill = c.req.query("skill");
    return c.json(await listFeedback(c.get("user"), {
      skill: skill === "writing" || skill === "speaking" ? skill : undefined,
      offset: Math.max(0, Number(c.req.query("offset")) || 0),
    }));
  });
  app.get("/ielts/feedback/samples", async (c) => c.json(await feedbackSamples()));
  app.get("/ielts/feedback/mistakes", async (c) => c.json(await listWsMistakes(c.get("user"))));
  app.get("/ielts/feedback/:id/cards", async (c) => c.json(await rewriteCards(c.get("user"), uuid.parse(c.req.param("id")))));
  app.post("/ielts/feedback/:id/cards/:key/check", async (c) => {
    const key = z.string().regex(/^[sv]\d{1,2}$/).parse(c.req.param("key"));
    const input = z.object({ text: z.string().trim().min(1).max(600), mode: z.enum(["typed", "spoken"]).default("typed") }).parse(await body(c.req));
    const id = uuid.parse(c.req.param("id"));
    return c.json(key.startsWith("v") ? await checkVocabCard(c.get("user"), id, key, input.text) : await checkRewrite(c.get("user"), id, key, input));
  });
  app.post("/ielts/feedback/:id/cards/:key/reveal", async (c) => {
    const key = z.string().regex(/^s\d{1,2}$/).parse(c.req.param("key"));
    return c.json(await revealRewrite(c.get("user"), uuid.parse(c.req.param("id")), key));
  });
}
