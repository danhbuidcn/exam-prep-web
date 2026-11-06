import { Hono } from "hono";
import { getProgressSummary, readAppVersion, readProfile, runPending, updateProfile } from "@exam-prep/core";
import type { ProfileUpdate } from "@exam-prep/shared";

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

app.get("/me/progress", async (c) => c.json(await getProgressSummary(c.get("user"))));

app.post("/ai/run", async (c) => c.json(await runPending({ max: 5 })));
