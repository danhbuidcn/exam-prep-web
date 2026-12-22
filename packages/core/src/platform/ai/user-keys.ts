import { AppError } from "@exam-prep/shared";
import { check } from "../database/check-result";
import { db } from "../database/supabase-admin";
import { DemoProvider } from "./demo-ai-provider";
import { GeminiProvider } from "./gemini-ai-provider";
import { ClaudeProvider, OpenAiProvider } from "./http-providers";
import type { AiProvider } from "./ai-provider";
import { decryptKey, encryptKey } from "./key-crypto";
import { assertPublicHttps } from "./public-url";

export const KEY_PROVIDERS = ["gemini", "openai", "claude", "other"] as const;
export type KeyProvider = (typeof KEY_PROVIDERS)[number];
export const MAX_KEYS = 5;

// What the browser may see: never the key itself.
export type KeyView = { id: string; provider: KeyProvider; model: string; baseUrl: string | null; last4: string; active: boolean };
export type NewKey = { provider: KeyProvider; model: string; baseUrl?: string | null; key: string };

type Row = { id: string; provider: string; model: string; base_url: string | null; key_last4: string; active: boolean; key_cipher?: string };
const VIEW_COLS = "id, provider, model, base_url, key_last4, active";

const toView = (r: Row): KeyView => ({ id: r.id, provider: r.provider as KeyProvider, model: r.model, baseUrl: r.base_url, last4: r.key_last4, active: r.active });

export function buildProvider(p: { provider: KeyProvider; model: string; baseUrl: string | null; key: string }): AiProvider {
  if (p.provider === "gemini") return new GeminiProvider(p.key, p.model);
  if (p.provider === "claude") return new ClaudeProvider(p.key, p.model);
  if (p.provider === "other") return new OpenAiProvider(p.key, p.model, p.baseUrl ?? "", true);
  return new OpenAiProvider(p.key, p.model);
}

export async function listKeys(userId: string): Promise<KeyView[]> {
  const rows = check<Row[]>(await db().from("ai_keys").select(VIEW_COLS).eq("user_id", userId).order("created_at"));
  return rows.map(toView);
}

export async function addKey(userId: string, input: NewKey): Promise<KeyView> {
  const key = input.key.trim();
  let baseUrl: string | null = null;
  if (input.provider === "other") {
    try {
      baseUrl = await assertPublicHttps(input.baseUrl ?? "");
    } catch {
      throw new AppError("ai_key_bad_url");
    }
  }
  const existing = await listKeys(userId);
  if (existing.length >= MAX_KEYS) throw new AppError("ai_key_limit");
  const row = check<Row>(
    await db()
      .from("ai_keys")
      .insert({
        user_id: userId,
        provider: input.provider,
        model: input.model.trim(),
        base_url: baseUrl,
        key_cipher: encryptKey(key),
        key_last4: key.slice(-4),
        active: existing.length === 0,
      })
      .select(VIEW_COLS)
      .single(),
  );
  return toView(row);
}

export async function deleteKey(userId: string, id: string): Promise<void> {
  check(await db().from("ai_keys").delete().eq("user_id", userId).eq("id", id));
}

export async function updateKeyModel(userId: string, id: string, model: string): Promise<void> {
  const rows = check<{ id: string }[]>(await db().from("ai_keys").update({ model: model.trim() }).eq("user_id", userId).eq("id", id).select("id"));
  if (rows.length === 0) throw new AppError("ai_key_not_found");
}

// Two steps (clear, then set): the unique index allows only one active key per user.
export async function activateKey(userId: string, id: string): Promise<void> {
  const own = check<{ id: string }[]>(await db().from("ai_keys").select("id").eq("user_id", userId).eq("id", id));
  if (own.length === 0) throw new AppError("ai_key_not_found");
  check(await db().from("ai_keys").update({ active: false }).eq("user_id", userId).eq("active", true));
  check(await db().from("ai_keys").update({ active: true }).eq("user_id", userId).eq("id", id));
}

async function activeRow(userId: string): Promise<Row | null> {
  return check<Row | null>(await db().from("ai_keys").select(`${VIEW_COLS}, key_cipher`).eq("user_id", userId).eq("active", true).maybeSingle());
}

function fakeAllowed(): boolean {
  return process.env.AI_PROVIDER === "fake" && (process.env.NODE_ENV !== "production" || process.env.ALLOW_FAKE_AI === "1");
}

// The provider for this user's active key; null when they have none. No fallback to a server key.
export async function getUserProvider(userId: string): Promise<AiProvider | null> {
  if (fakeAllowed()) return new DemoProvider();
  const row = await activeRow(userId);
  if (!row?.key_cipher) return null;
  return buildProvider({ provider: row.provider as KeyProvider, model: row.model, baseUrl: row.base_url, key: decryptKey(row.key_cipher) });
}

export async function userHasKey(userId: string): Promise<boolean> {
  if (fakeAllowed()) return true;
  return (await activeRow(userId)) !== null;
}
