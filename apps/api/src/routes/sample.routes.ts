import { samplePage } from "@exam-prep/core";
import type { Hono } from "hono";
import type { Env } from "../middleware/auth";

export function mountSample(app: Hono<Env>) {
  app.get("/ielts/sample-list", (c) => c.json(samplePage(c.req.query("skill") === "s" ? "speaking" : "writing", c.req.query())));
}
