import type { Hono } from "hono";
import { z } from "zod";
import { activateKey, addKey, deleteKey, KEY_PROVIDERS, listKeys, updateKeyModel } from "@exam-prep/core";
import type { Env } from "../middleware/auth";
import { readJson } from "../http/request";

const model = z.string().trim().min(1).max(100);
const newKey = z.object({
  provider: z.enum(KEY_PROVIDERS),
  model,
  baseUrl: z.string().trim().max(300).nullish(),
  key: z.string().trim().min(8).max(500),
});

// Keys are write-only: responses carry the last 4 characters, never the key.
export function mountAiKeys(app: Hono<Env>) {
  app.get("/me/ai-keys", async (c) => c.json(await listKeys(c.get("user").userId)));
  app.post("/me/ai-keys", async (c) => c.json(await addKey(c.get("user").userId, newKey.parse(await readJson(c.req))), 201));
  app.delete("/me/ai-keys/:id", async (c) => {
    await deleteKey(c.get("user").userId, c.req.param("id"));
    return c.body(null, 204);
  });
  app.put("/me/ai-keys/:id/active", async (c) => {
    await activateKey(c.get("user").userId, c.req.param("id"));
    return c.body(null, 204);
  });
  app.patch("/me/ai-keys/:id", async (c) => {
    const body = z.object({ model }).parse(await readJson(c.req));
    await updateKeyModel(c.get("user").userId, c.req.param("id"), body.model);
    return c.body(null, 204);
  });
}
