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

/** Reads `Authorization: Bearer <token>`, asks Supabase Auth who it is, sets `user` on the context. */
export const requireAuth: MiddlewareHandler<Env> = async (c, next) => {
  const token = /^Bearer (.+)$/.exec(c.req.header("Authorization") ?? "")?.[1];
  if (!token) throw new ApiError("unauthorized", "Missing bearer token");
  const db = userClient(token);
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) throw new ApiError("unauthorized", "Invalid or expired token");
  c.set("user", { db, userId: data.user.id });
  await next();
};
