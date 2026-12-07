import { Hono } from "hono";
import { z } from "zod";
import {
  addConsent,
  deleteAccount,
  discardAttempt,
  findOpenExam,
  getAttempt,
  getExam,
  listExamSeries,
  listTestFacets,
  readExamResult,
  startExam,
  startExamSection,
  listTests,
  errorLogPage,
  readHistory,
  readResult,
  readTestProgress,
  saveProgress,
  setReason,
  startAttempt,
  submitAttempt,
  testForTaking,
  getProgressSummary,
  historyPage,
  testListPage,
  markNotificationsRead,
  readNotifications,
  readAiUsage,
  readAppVersion,
  readConsents,
  readProfile,
  runPending,
  updateProfile,
} from "@exam-prep/core";
import { CONSENT_KINDS, type ConsentKind, type ProfileUpdate } from "@exam-prep/shared";

import { requireAuth, requireFreshAuth, type Env } from "./auth";
import { ApiError, onError } from "./errors";
import { mountS3 } from "./s3-routes";
import { mountS4 } from "./s4-routes";
import { mountS5 } from "./s5-routes";
import { mountS6 } from "./s6-routes";
import { mountPronunciation } from "./pronunciation-routes";
import { mountExaminer } from "./examiner-routes";

async function jsonBody(req: { json(): Promise<unknown> }): Promise<ProfileUpdate> {
  try {
    return (await req.json()) as ProfileUpdate;
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

export const app = new Hono<Env>().basePath("/api/v1");

app.onError(onError);
app.notFound((c) => c.json({ error: { code: "not_found", message: "Not found" } }, 404));

app.get("/health", (c) => c.json({ ok: true }));

// Public: the app checks it before login.
app.get("/app-version", async (c) => c.json(await readAppVersion()));

app.use("/me/*", requireAuth);
app.use("/ai/*", requireAuth);
app.use("/ielts/*", requireAuth);

app.get("/me", async (c) => c.json(await readProfile(c.get("user"))));

app.patch("/me", async (c) => c.json(await updateProfile(c.get("user"), await jsonBody(c.req))));

// Saves the survey answers and marks the user as onboarded.
app.post("/me/onboarding", async (c) => {
  const answers = await jsonBody(c.req);
  return c.json(await updateProfile(c.get("user"), { ...answers, onboarded_at: new Date().toISOString() }));
});

app.get("/me/consents", async (c) => c.json(await readConsents(c.get("user"))));

// Adds a row: agreeing and withdrawing are both new rows. policy_version is optional (defaults to the current texts).
app.post("/me/consents", async (c) => {
  const body = (await jsonBody(c.req)) as unknown as { kind?: unknown; granted?: unknown; policy_version?: unknown };
  const { kind, granted, policy_version: version } = body;
  if (!CONSENT_KINDS.includes(kind as ConsentKind) || typeof granted !== "boolean") {
    throw new ApiError("validation_error", "kind must be terms or voice and granted a boolean");
  }
  if (version !== undefined && typeof version !== "string") throw new ApiError("validation_error", "policy_version must be a string");
  await addConsent(c.get("user"), kind as ConsentKind, granted, version);
  return c.json(await readConsents(c.get("user")), 201);
});

app.get("/me/ai-usage", async (c) => c.json(await readAiUsage(c.get("user"))));

// Permanent: removes the auth user and every row and voice file of the user.
app.delete("/me", requireFreshAuth, async (c) => {
  await deleteAccount(c.get("user"));
  return c.body(null, 204);
});

app.get("/me/progress", async (c) => c.json(await getProgressSummary(c.get("user"))));

// ---- F9: notifications ----
app.get("/me/notifications", async (c) => c.json(await readNotifications(c.get("user"))));
app.post("/me/notifications/read", async (c) => {
  await markNotificationsRead(c.get("user"));
  return c.body(null, 204);
});

app.post("/ai/run", async (c) => c.json(await runPending({ max: 5 })));

// ---- IELTS mock tests (S2) ----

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

async function body(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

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
  const input = startSchema.parse(await body(c.req));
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
  const { answers, elapsedSeconds } = progressSchema.parse(await body(c.req));
  await saveProgress(c.get("user"), c.req.param("id"), answers, elapsedSeconds);
  return c.body(null, 204);
});

app.post("/ielts/attempts/:id/submit", async (c) => {
  const { answers, elapsedSeconds } = progressSchema.parse(await body(c.req));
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
    .parse(await body(c.req));
  await setReason(c.get("user"), c.req.param("id"), questionId, reason);
  return c.body(null, 204);
});

// ---- Exam mode (F6): Listening then Reading, each with its own clock ----

const moduleSchema = z.enum(["academic", "general"]);

app.get("/ielts/exam/series", async (c) => {
  const module = moduleSchema.parse(c.req.query("module") ?? "academic");
  return c.json({ series: await listExamSeries(c.get("user"), module) });
});

app.post("/ielts/exam", async (c) => {
  const input = z.object({ series: z.string().min(1), module: moduleSchema }).parse(await body(c.req));
  return c.json(await startExam(c.get("user"), input), 201);
});

app.get("/ielts/exam/open", async (c) => c.json({ open: await findOpenExam(c.get("user")) }));

app.get("/ielts/exam/:id", async (c) => c.json(await getExam(c.get("user"), c.req.param("id"))));

app.post("/ielts/exam/:id/section", async (c) => c.json(await startExamSection(c.get("user"), c.req.param("id")), 201));

app.get("/ielts/exam/:id/result", async (c) => c.json(await readExamResult(c.get("user"), c.req.param("id"))));

// ---- S3: vocabulary, grammar, dictation ----
mountS3(app);

// ---- S4: writing, speaking, impromptu, feedback ----
mountS4(app);

// ---- S5: placement check, plan, dashboard, stats ----
mountS5(app);

// ---- S6: shadowing, lessons, tutor ----
mountS6(app);
// ---- F8: pronunciation path ----
mountPronunciation(app);
// ---- AI speaking examiner ----
mountExaminer(app);
