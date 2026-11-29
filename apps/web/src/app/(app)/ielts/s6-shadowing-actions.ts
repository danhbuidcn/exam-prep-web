"use server";

import { revalidatePath } from "next/cache";
import { callApi } from "@/lib/api";

/**
 * Server action for the shadowing player: score one sentence (POST /ielts/shadowing/:id/score).
 * It calls our own /api/v1 as the signed-in user, so it can do nothing the API would not allow.
 */
export async function scoreShadowAction<T = unknown>(id: string, index: number, said: string): Promise<T> {
  if (!/^(dc|sp|us)-[0-9a-zA-Z-]{1,80}$/.test(id)) throw new Error("Bad lesson id");
  return callApi<T>("POST", `/ielts/shadowing/${id}/score`, { index, said });
}

export type OwnAudioResult<T = object> = ({ ok: true } & T) | { ok: false; reason: "limit" | "invalid" | "error" };

/** The API answers 409 for "too many own lessons" and 400 for a bad file or text. */
async function ownCall<T>(method: "POST" | "DELETE", path: string, body?: unknown): Promise<OwnAudioResult<T>> {
  try {
    return { ok: true, ...(await callApi<T>(method, path, body)) };
  } catch (e) {
    const status = /failed: (\d+)/.exec(e instanceof Error ? e.message : "")?.[1];
    return { ok: false, reason: status === "409" ? "limit" : status === "400" ? "invalid" : "error" };
  }
}

/** Step 1 of adding own audio: where the browser may put the file (it goes straight to Storage). */
export async function startOwnAudioAction(mimeType: string, size: number) {
  return ownCall<{ path: string; token: string }>("POST", "/ielts/shadowing/upload", { mimeType, size });
}

/** Step 2: the file is stored; save the lesson with its transcript. */
export async function saveOwnAudioAction(input: { title: string; transcript: string; durationSeconds: number; path: string }) {
  const result = await ownCall<{ id: string }>("POST", "/ielts/shadowing", input);
  if (result.ok) revalidatePath("/ielts/shadowing");
  return result;
}

export async function deleteOwnAudioAction(id: string): Promise<OwnAudioResult> {
  if (!/^us-[0-9a-f-]{36}$/.test(id)) return { ok: false, reason: "invalid" };
  const result = await ownCall("DELETE", `/ielts/shadowing/${id}`);
  if (result.ok) revalidatePath("/ielts/shadowing");
  return result;
}
