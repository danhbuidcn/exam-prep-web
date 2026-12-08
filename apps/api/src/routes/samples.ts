import { samplePage } from "@exam-prep/core";
import type { Hono } from "hono";
import type { Env } from "../auth";

export function mountSamples(app: Hono<Env>) {
  app.get("/ielts/sample-list", (c) => c.json(samplePage(c.req.query("skill") === "s" ? "speaking" : "writing", c.req.query())));
}
