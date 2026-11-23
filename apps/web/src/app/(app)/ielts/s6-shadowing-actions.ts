"use server";

import { callApi } from "@/lib/api";

/**
 * Server action for the shadowing player: score one sentence (POST /ielts/shadowing/:id/score).
 * It calls our own /api/v1 as the signed-in user, so it can do nothing the API would not allow.
 */
export async function scoreShadowAction<T = unknown>(id: string, index: number, said: string): Promise<T> {
  if (!/^(dc|sp)-[0-9a-zA-Z-]{1,80}$/.test(id)) throw new Error("Bad lesson id");
  return callApi<T>("POST", `/ielts/shadowing/${id}/score`, { index, said });
}
