import type { Hono } from "hono";
import { z } from "zod";
import { examSummaryInput, gradeExamAnswerNow, readProfile, startSpeakingExam, summarizeExam } from "@exam-prep/core";
import type { Env } from "../middleware/auth";
import { readJson } from "../http/request";

const answerBody = z.object({
  part: z.coerce
    .number()
    .int()
    .min(1)
    .max(3)
    .transform((p) => p as 1 | 2 | 3),
  question: z.string().trim().min(1).max(500),
  transcript: z.string().trim().max(5000),
  durationMs: z.coerce.number().int().min(0).max(300_000).default(0),
});

export function mountSpeakingExaminer(app: Hono<Env>) {
  app.get("/ielts/speaking/exam/start", async (c) => {
    const mode = z
      .enum(["full", "quick"])
      .default("full")
      .parse(c.req.query("mode") ?? undefined);
    const testId = c.req.query("testId") || undefined;
    return c.json(await startSpeakingExam({ mode, testId }));
  });

  app.post("/ielts/speaking/exam/answer", async (c) => {
    const input = answerBody.parse(await readJson(c.req));
    const user = c.get("user");
    const profile = await readProfile(user);
    return c.json(await gradeExamAnswerNow(user.userId, { ...input, lang: profile.locale === "en" ? "en" : "vi" }));
  });

  app.post("/ielts/speaking/exam/finish", async (c) => {
    return c.json(summarizeExam(examSummaryInput.parse(((await readJson(c.req)) as { answers?: unknown })?.answers)));
  });
}
