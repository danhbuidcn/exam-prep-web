import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@exam-prep/shared";
import type { UserContext } from "@exam-prep/core";
import type { MiddlewareHandler } from "hono";

import { ApiError } from "./errors";

export type Env = { Variables: { user: UserContext } };

/** A Supabase client that acts as the token's user (RLS applies). */
export function userClient(token: string): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

function bearerToken(header: string | undefined): string {
  const token = /^Bearer (.+)$/.exec(header ?? "")?.[1];
  if (!token) throw new ApiError("unauthorized", "Missing bearer token");
  return token;
}

/**
 * Reads `Authorization: Bearer <token>`, verifies the JWT locally with getClaims() (no round trip to
 * Supabase Auth; the signing keys are cached), sets `user` on the context.
 */
export const requireAuth: MiddlewareHandler<Env> = async (c, next) => {
  const token = bearerToken(c.req.header("Authorization"));
  const db = userClient(token);
  const { data, error } = await db.auth.getClaims(token);
  const userId = data?.claims.sub;
  if (error || !userId) throw new ApiError("unauthorized", "Invalid or expired token");
  c.set("user", { db, userId });
  await next();
};

/** For sensitive actions (delete account): also asks Supabase Auth, so a revoked session or deleted user is refused. */
export const requireFreshAuth: MiddlewareHandler<Env> = async (c, next) => {
  const token = bearerToken(c.req.header("Authorization"));
  const { data, error } = await c.get("user").db.auth.getUser(token);
  if (error || data.user?.id !== c.get("user").userId) throw new ApiError("unauthorized", "Invalid or expired token");
  await next();
};
