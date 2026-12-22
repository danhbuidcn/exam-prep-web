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

export const addKeyAction = (input: { provider: KeyProvider; model: string; baseUrl?: string; key: string }) =>
  run(() => callApi<KeyView>("POST", "/me/ai-keys", { ...input, baseUrl: input.provider === "other" ? input.baseUrl : undefined }));

export const deleteKeyAction = (id: string) => run(() => callApi("DELETE", `/me/ai-keys/${encodeURIComponent(id)}`));

export const activateKeyAction = (id: string) => run(() => callApi("PUT", `/me/ai-keys/${encodeURIComponent(id)}/active`));
