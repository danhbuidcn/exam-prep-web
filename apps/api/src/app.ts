import { Hono } from "hono";
import {
  addConsent,
  deleteAccount,
  getProgressSummary,
  readAiUsage,
  readAppVersion,
  readConsents,
  readProfile,
  runPending,
  updateProfile,
} from "@exam-prep/core";
import { CONSENT_KINDS, type ConsentKind, type ProfileUpdate } from "@exam-prep/shared";

import { requireAuth, type Env } from "./auth";
import { ApiError, onError } from "./errors";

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
app.delete("/me", async (c) => {
  await deleteAccount(c.get("user"));
  return c.body(null, 204);
});

app.get("/me/progress", async (c) => c.json(await getProgressSummary(c.get("user"))));

app.post("/ai/run", async (c) => c.json(await runPending({ max: 5 })));
