"use server";

import { revalidatePath } from "next/cache";
import { callApi, callApiForm } from "@/lib/api";

const ALLOWED = /^\/ielts\/(writing|speaking|impromptu|feedback|ws)(\/|\?|$)/;
const safe = (path: string) => ALLOWED.test(path) && !/\.\.|\/\/|\\|%2e|%2f|%5c|#/i.test(path);

/**
 * One server action for S4 client interactions (Writing, Speaking, Impromptu, feedback).
 * It calls our own /api/v1 as the signed-in user, so it can do nothing the API would not allow.
 */
export async function s4Action<T = unknown>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown, revalidate?: string): Promise<T> {
  if (!safe(path)) throw new Error("Path not allowed");
  const result = await callApi<T>(method, path, body);
  if (revalidate) revalidatePath(revalidate);
  return result;
}

/** Audio upload (answer recording or "say it again"): multipart to the API. */
export async function s4Upload<T = unknown>(path: string, form: FormData): Promise<T> {
  if (!safe(path) || !/^\/ielts\/speaking\/(attempts\/[0-9a-f-]{36}\/answers|transcribe)$/.test(path)) throw new Error("Path not allowed");
  return callApiForm<T>(path, form);
}
