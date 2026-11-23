// S6 lessons routes. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import type { Env } from "./auth";

export function mountLessons(_app: Hono<Env>) {}
