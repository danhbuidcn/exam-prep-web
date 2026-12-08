import type { Hono } from "hono";
import { z } from "zod";
import { checkDictationSentence, dictationHint, dictationSummary, getDictation, listDictation, listDictationPage, revealDictationSentence, saveDictationPosition, startDictation } from "@exam-prep/core";
import type { Env } from "../auth";
import { readJson } from "../request";

export function mountDictation(app: Hono<Env>) {
  const modeSchema = z.enum(["full", "blanks"]);
  app.get("/ielts/dictation", async (c) => c.json({ items: await listDictation(c.get("user")) }));
  app.get("/ielts/dictation-list", async (c) => c.json(await listDictationPage(c.get("user"), c.req.query())));
  app.get("/ielts/dictation/:id", async (c) => c.json(await getDictation(c.get("user"), c.req.param("id"), modeSchema.parse(c.req.query("mode") ?? "full"))));
  app.post("/ielts/dictation/:id/attempts", async (c) => {
    const { mode } = z.object({ mode: modeSchema }).parse(await readJson(c.req));
    return c.json(await startDictation(c.get("user"), c.req.param("id"), mode), 201);
  });
  app.post("/ielts/dictation/attempts/:id/check", async (c) => {
    // `hints` from older clients is accepted and ignored: the server counts hints itself (C1).
    const input = z.object({ index: z.number().int().min(0).max(50), answers: z.array(z.string().max(60)).max(60), hints: z.number().int().min(0).max(60).optional() }).parse(await readJson(c.req));
    return c.json(await checkDictationSentence(c.get("user"), c.req.param("id"), { index: input.index, answers: input.answers }));
  });
  app.post("/ielts/dictation/attempts/:id/hint", async (c) => {
    const input = z.object({ index: z.number().int().min(0).max(50), box: z.number().int().min(0).max(60) }).parse(await readJson(c.req));
    return c.json(await dictationHint(c.get("user"), c.req.param("id"), input));
  });
  app.post("/ielts/dictation/attempts/:id/reveal", async (c) => {
    const { index } = z.object({ index: z.number().int().min(0).max(50) }).parse(await readJson(c.req));
    return c.json(await revealDictationSentence(c.get("user"), c.req.param("id"), index));
  });
  app.put("/ielts/dictation/attempts/:id", async (c) => {
    const { index } = z.object({ index: z.number().int().min(0).max(50) }).parse(await readJson(c.req));
    await saveDictationPosition(c.get("user"), c.req.param("id"), index);
    return c.body(null, 204);
  });
  app.get("/ielts/dictation/attempts/:id/summary", async (c) => c.json(await dictationSummary(c.get("user"), c.req.param("id"))));
}
