"use server";

import { revalidatePath } from "next/cache";
import { callApi } from "@/shared/server";

const ALLOWED = /^\/ielts\/(vocab|grammar|dictation)(\/|\?|$)/;

export async function learningApiAction<T = unknown>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  revalidate?: string,
): Promise<T> {
  if (!ALLOWED.test(path) || /\.\.|\/\/|\\|%2e|%2f|%5c|#/i.test(path)) throw new Error("Path not allowed");
  const result = await callApi<T>(method, path, body);
  if (revalidate) revalidatePath(revalidate);
  return result;
}
