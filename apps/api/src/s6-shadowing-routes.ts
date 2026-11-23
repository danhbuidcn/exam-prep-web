// S6 shadowing routes. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import type { Env } from "./auth";

export function mountShadowing(_app: Hono<Env>) {}
