// S6 routes: one file per feature so workers never share a file.
import { samplePage } from "@exam-prep/core";
import type { Hono } from "hono";
import type { Env } from "./auth";
import { mountLessons } from "./s6-lessons-routes";
import { mountShadowing } from "./s6-shadowing-routes";
import { mountTools } from "./s6-tools-routes";
import { mountTutor } from "./s6-tutor-routes";

export function mountS6(app: Hono<Env>) {
  mountShadowing(app);
  mountLessons(app);
  mountTutor(app);
  mountTools(app);
  // L17: paged sample library (docs/specs/design/lists.md); `skill=s` = speaking, otherwise writing.
  app.get("/ielts/sample-list", (c) => c.json(samplePage(c.req.query("skill") === "s" ? "speaking" : "writing", c.req.query())));
}
