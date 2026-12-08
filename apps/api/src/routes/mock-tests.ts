import type { Hono } from "hono";
import { z } from "zod";
import { discardAttempt, getAttempt, listTestFacets, listTests, errorLogPage, readHistory, readResult, readTestProgress, saveProgress, setReason, startAttempt, submitAttempt, testForTaking, historyPage, testListPage } from "@exam-prep/core";
import { type Env } from "../auth";
import { readJson } from "../request";
import { ApiError } from "../errors";

const answersSchema = z.record(
  z.string(),
  z.object({
    value: z.union([z.string(), z.array(z.string())]).optional(),
    flagged: z.boolean().optional(),
    reason: z.enum(["time_out", "unknown_word", "trap", "paraphrase"]).optional(),
  }),
);
const startSchema = z.object({
  testId: z.string().uuid(),
  mode: z.enum(["practice", "drill", "exam"]),
  parts: z.array(z.number().int().min(1).max(4)).optional(),
  feedback: z.enum(["instant", "end"]).optional(),
});
const progressSchema = z.object({ answers: answersSchema, elapsedSeconds: z.number().int().min(0) });

export function mountMockTests(app: Hono<Env>) {
  // List of tests with the user's progress on each (open attempt, practised parts).
  app.get("/ielts/tests", async (c) => {
    const skill = c.req.query("skill");
    const module = c.req.query("module");
    if (skill && skill !== "listening" && skill !== "reading") throw new ApiError("validation_error", "skill must be listening or reading");
    const tests = await listTests({ program: "ielts", skill, module });
    const progress = await readTestProgress(c.get("user"), tests.map((t) => t.id));
    return c.json({ tests: tests.map((t) => ({ ...t, progress: progress[t.id] })) });
  });

  // Paged list of tests (search, series, page) and of the learner's history: docs/specs/design/lists.md
  app.get("/ielts/test-list", async (c) => {
    const skill = c.req.query("skill");
    if (skill && skill !== "listening" && skill !== "reading") throw new ApiError("validation_error", "skill must be listening or reading");
    return c.json(await testListPage(c.get("user"), c.req.query()));
  });
  app.get("/ielts/history", async (c) => c.json(await historyPage(c.get("user"), c.req.query())));

  // Parts of every test with their topic and question types, for the "by topic" and "by type" views.
  app.get("/ielts/facets", async (c) => c.json({ facets: await listTestFacets("ielts") }));

  app.post("/ielts/attempts", async (c) => {
    const input = startSchema.parse(await readJson(c.req));
    return c.json(await startAttempt(c.get("user"), input), 201);
  });

  app.get("/ielts/attempts", async (c) => c.json({ history: await readHistory(c.get("user")) }));

  app.get("/ielts/attempts/:id", async (c) => c.json(await getAttempt(c.get("user"), c.req.param("id"))));

  // The test to take. Answers are sent only when the learner chose instant feedback (never in exam mode).
  app.get("/ielts/attempts/:id/test", async (c) => {
    const attempt = await getAttempt(c.get("user"), c.req.param("id"));
    const reveal = attempt.feedback_mode === "instant" && attempt.mode !== "exam";
    return c.json(await testForTaking(attempt.test_ref!, attempt.content_version!, reveal));
  });

  // Leaving the page: keep the answers, do not grade.
  app.put("/ielts/attempts/:id", async (c) => {
    const { answers, elapsedSeconds } = progressSchema.parse(await readJson(c.req));
    await saveProgress(c.get("user"), c.req.param("id"), answers, elapsedSeconds);
    return c.body(null, 204);
  });

  app.post("/ielts/attempts/:id/submit", async (c) => {
    const { answers, elapsedSeconds } = progressSchema.parse(await readJson(c.req));
    return c.json(await submitAttempt(c.get("user"), c.req.param("id"), answers, elapsedSeconds));
  });

  app.delete("/ielts/attempts/:id", async (c) => {
    await discardAttempt(c.get("user"), c.req.param("id"));
    return c.body(null, 204);
  });

  app.get("/ielts/attempts/:id/result", async (c) => c.json(await readResult(c.get("user"), c.req.param("id"))));

  // Wrong and blank questions of the last 30 days, with the guessed reason.
  app.get("/ielts/error-log", async (c) => c.json(await errorLogPage(c.get("user"), c.req.query())));

  // The learner changes the reason of one question; `reason: null` goes back to the guess.
  app.put("/ielts/attempts/:id/reason", async (c) => {
    const { questionId, reason } = z
      .object({ questionId: z.string().min(1), reason: z.enum(["time_out", "unknown_word", "trap", "paraphrase"]).nullable() })
      .parse(await readJson(c.req));
    await setReason(c.get("user"), c.req.param("id"), questionId, reason);
    return c.body(null, 204);
  });
}
