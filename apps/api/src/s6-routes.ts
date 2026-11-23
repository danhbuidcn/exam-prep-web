// S6 routes: one file per feature so workers never share a file.
import type { Hono } from "hono";
import type { Env } from "./auth";
import { mountLessons } from "./s6-lessons-routes";
import { mountShadowing } from "./s6-shadowing-routes";
import { mountTutor } from "./s6-tutor-routes";

export function mountS6(app: Hono<Env>) {
  mountShadowing(app);
  mountLessons(app);
  mountTutor(app);
}
