import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { app } from "@exam-prep/api";
import type { Profile, ProfileUpdate } from "@exam-prep/shared";
import { userDb } from "@/lib/db/session";

/**
 * Calls our own /api/v1 in-process (same Hono app the mobile client reaches over HTTP),
 * sending the session's access token as a Bearer token.
 */
async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const { data } = await (await userDb()).auth.getSession();
  const token = data.session?.access_token;
  if (!token) redirect("/login");
  const res = await app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) redirect("/login");
  if (!res.ok) throw new Error(`API ${method} ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

/** Cached per request: the layout and the page share one call. */
export const getProfile = cache(() => call<Profile>("GET", "/me"));

export const updateProfile = (patch: ProfileUpdate) => call<Profile>("PATCH", "/me", patch);

export const getProgressSummary = () =>
  call<{ xp: number; level: number; streak: number }>("GET", "/me/progress");
