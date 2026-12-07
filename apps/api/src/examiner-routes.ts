// AI speaking examiner routes. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import { examSummaryInput, gradeExamAnswerNow, readProfile, startSpeakingExam, summarizeExam } from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

async function body(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

const answerBody = z.object({
  part: z.coerce.number().int().min(1).max(3).transform((p) => p as 1 | 2 | 3),
  question: z.string().trim().min(1).max(500),
  transcript: z.string().trim().max(5000),
  durationMs: z.coerce.number().int().min(0).max(300_000).default(0),
});

/**
 * GET  /ielts/speaking/exam/start?mode=full|quick[&testId]: the questions in speaking order, with prep/speak seconds.
 * POST /ielts/speaking/exam/answer: grades one answer (one AI call). Always 200 `{status}`, where status is
 *   `done` (+ result) · `too_short` (speak again) · `noai` (no key) · `failed` (try again) · `quota` (+ scope: global|user|provider).
 *   The learner never sees these codes; the screen shows a friendly sentence for each.
 * POST /ielts/speaking/exam/finish: sums the graded answers into the final bands (no AI call).
 */
export function mountExaminer(app: Hono<Env>) {
  app.get("/ielts/speaking/exam/start", async (c) => {
    const mode = z.enum(["full", "quick"]).default("full").parse(c.req.query("mode") ?? undefined);
    const testId = c.req.query("testId") || undefined;
    return c.json(await startSpeakingExam({ mode, testId }));
  });

  app.post("/ielts/speaking/exam/answer", async (c) => {
    const input = answerBody.parse(await body(c.req));
    const user = c.get("user");
    const profile = await readProfile(user);
    return c.json(await gradeExamAnswerNow(user.userId, { ...input, lang: profile.locale === "en" ? "en" : "vi" }));
  });

  app.post("/ielts/speaking/exam/finish", async (c) => {
    return c.json(summarizeExam(examSummaryInput.parse((await body(c.req) as { answers?: unknown })?.answers)));
  });
}
