"use server";

import { revalidatePath } from "next/cache";
import { callApi } from "@/lib/api";

const ALLOWED = /^\/ielts\/(vocab|grammar|dictation)(\/|\?|$)/;

/**
 * One server action for every S3 client interaction (vocab, grammar, dictation).
 * It calls our own /api/v1 as the signed-in user, so it can do nothing the API would not allow.
 * `revalidate`: page path to refresh after a change.
 */
export async function s3Action<T = unknown>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown, revalidate?: string): Promise<T> {
  // No dot-segments, doubled or escaped slashes, encoded dots, or fragments: they could walk out of the allowed prefix.
  if (!ALLOWED.test(path) || /\.\.|\/\/|\\|%2e|%2f|%5c|#/i.test(path)) throw new Error("Path not allowed");
  const result = await callApi<T>(method, path, body);
  if (revalidate) revalidatePath(revalidate);
  return result;
}
