import type { Hono } from "hono";
import { addConsent, deleteAccount, getProgressSummary, markNotificationsRead, readNotifications, readAiUsage, readConsents, readProfile, runPending, updateProfile } from "@exam-prep/core";
import { CONSENT_KINDS, type ConsentKind, type ProfileUpdate } from "@exam-prep/shared";
import { requireFreshAuth, type Env } from "../auth";
import { readJson } from "../request";
import { ApiError } from "../errors";

export function mountMe(app: Hono<Env>) {
  app.get("/me", async (c) => c.json(await readProfile(c.get("user"))));

  app.patch("/me", async (c) => c.json(await updateProfile(c.get("user"), (await readJson(c.req)) as ProfileUpdate)));

  // Saves the survey answers and marks the user as onboarded.
  app.post("/me/onboarding", async (c) => {
    const answers = (await readJson(c.req)) as ProfileUpdate;
    return c.json(await updateProfile(c.get("user"), { ...answers, onboarded_at: new Date().toISOString() }));
  });

  app.get("/me/consents", async (c) => c.json(await readConsents(c.get("user"))));

  // Adds a row: agreeing and withdrawing are both new rows. policy_version is optional (defaults to the current texts).
  app.post("/me/consents", async (c) => {
    const body = ((await readJson(c.req)) as ProfileUpdate) as unknown as { kind?: unknown; granted?: unknown; policy_version?: unknown };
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

  app.get("/me/notifications", async (c) => c.json(await readNotifications(c.get("user"))));
  app.post("/me/notifications/read", async (c) => {
    await markNotificationsRead(c.get("user"));
    return c.body(null, 204);
  });

  app.post("/ai/run", async (c) => c.json(await runPending({ max: 5 })));
}
