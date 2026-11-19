// F11: the learning road. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { markRoadItemDone, readRoad, readRoadUnit, skipDiagnostic } from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

export function mountRoad(app: Hono<Env>) {
  app.get("/ielts/road", async (c) => c.json(await readRoad(c.get("user"))));

  app.get("/ielts/road/units/:index", async (c) => {
    const index = Number(c.req.param("index"));
    if (!Number.isInteger(index)) throw new ApiError("validation_error", "Unit must be a whole number");
    return c.json(await readRoadUnit(c.get("user"), index));
  });

  // The result screen of a take screen opened with ?from=road&node=<key> reports the item finished.
  app.post("/ielts/road/items/:key/done", async (c) => c.json(await markRoadItemDone(c.get("user"), c.req.param("key"))));

  app.post("/ielts/road/skip-diagnostic", async (c) => {
    await skipDiagnostic(c.get("user"));
    return c.body(null, 204);
  });
}
