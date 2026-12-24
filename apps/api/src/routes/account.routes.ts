import { AppError } from "@exam-prep/shared";
import type { Hono } from "hono";
import {
  addConsent,
  deleteAccount,
  getProgressSummary,
  markNotificationsRead,
  readNotifications,
  readAiUsage,
  readConsents,
  readProfile,
  runPending,
  updateProfile,
} from "@exam-prep/core";
import { CONSENT_KINDS, type ConsentKind, type ProfileUpdate } from "@exam-prep/shared";
import { requireFreshAuth, type Env } from "../middleware/auth";
import { readJson } from "../http/request";

export function mountAccount(app: Hono<Env>) {
  app.get("/me", async (c) => c.json(await readProfile(c.get("user"))));

  app.patch("/me", async (c) => c.json(await updateProfile(c.get("user"), (await readJson(c.req)) as ProfileUpdate)));

  app.post("/me/onboarding", async (c) => {
    const answers = (await readJson(c.req)) as ProfileUpdate;
    return c.json(await updateProfile(c.get("user"), { ...answers, onboarded_at: new Date().toISOString() }));
  });

  app.get("/me/consents", async (c) => c.json(await readConsents(c.get("user"))));

  app.post("/me/consents", async (c) => {
    const body = (await readJson(c.req)) as ProfileUpdate as unknown as { kind?: unknown; granted?: unknown; policy_version?: unknown };
    const { kind, granted, policy_version: version } = body;
    if (!CONSENT_KINDS.includes(kind as ConsentKind) || typeof granted !== "boolean") {
      throw new AppError("invalid_consent");
    }
    if (version !== undefined && typeof version !== "string") throw new AppError("invalid_policy_version");
    await addConsent(c.get("user"), kind as ConsentKind, granted, version);
    return c.json(await readConsents(c.get("user")), 201);
  });

  app.get("/me/ai-usage", async (c) => c.json(await readAiUsage(c.get("user"))));

  app.delete("/me", requireFreshAuth, async (c) => {
    await deleteAccount(c.get("user"));
    return c.body(null, 204);
  });

  app.get("/me/progress", async (c) => c.json(await getProgressSummary(c.get("user"))));

  app.get("/me/notifications", async (c) => c.json(await readNotifications(c.get("user"))));
  app.post("/me/notifications/read", async (c) => {
    const id = c.req.query("id");
    await markNotificationsRead(c.get("user"), id && /^[0-9a-f-]{36}$/i.test(id) ? id : undefined);
    return c.body(null, 204);
  });

  app.post("/ai/run", async (c) => c.json(await runPending({ max: 5 })));
}
