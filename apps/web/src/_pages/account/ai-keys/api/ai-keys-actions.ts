"use server";

import { revalidatePath } from "next/cache";
import { callApi } from "@/shared/server";
import type { KeyProvider, KeyView } from "../model/key-models";

export type KeyResult = { ok: true } | { ok: false };

async function run(fn: () => Promise<unknown>): Promise<KeyResult> {
  try {
    await fn();
  } catch {
    return { ok: false };
  }
  revalidatePath("/settings/keys");
  return { ok: true };
}

export async function addKeyAction(input: { provider: KeyProvider; model: string; baseUrl?: string; key: string }): Promise<KeyResult> {
  return run(() => callApi<KeyView>("POST", "/me/ai-keys", { ...input, baseUrl: input.provider === "other" ? input.baseUrl : undefined }));
}

export async function deleteKeyAction(id: string): Promise<KeyResult> {
  return run(() => callApi("DELETE", `/me/ai-keys/${encodeURIComponent(id)}`));
}

export async function activateKeyAction(id: string): Promise<KeyResult> {
  return run(() => callApi("PUT", `/me/ai-keys/${encodeURIComponent(id)}/active`));
}

export async function changeModelAction(id: string, model: string): Promise<KeyResult> {
  return run(() => callApi("PATCH", `/me/ai-keys/${encodeURIComponent(id)}`, { model }));
}
