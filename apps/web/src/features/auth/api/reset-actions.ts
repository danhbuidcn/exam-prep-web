"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db as adminDb } from "@exam-prep/core/src/platform/database/supabase-admin";
import { userDb } from "@/shared/server";
import type { MessageKey } from "@exam-prep/i18n";

export type ResetResult = { ok?: true; done?: true; error?: MessageKey; field?: "email" | "code" | "pw" | "pw2" };

// Every answer to "send a code" takes at least this long, so timing does not show whether the email has an account.
const MIN_REQUEST_MS = 1500;

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

/** Sends a 6-digit code. The answer is the same whether or not the email has an account. */
export async function requestResetCode(form: FormData): Promise<ResetResult> {
  const started = Date.now();
  const email = text(form, "email").toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "errEmailInvalid", field: "email" };
  const gate = await adminDb().rpc("reset_request", { p_email: hash(email), p_ip: hash(await clientIp()) });
  if (gate.error) throw new Error("reset gate failed");
  // 'wait' and 'limited' send nothing and still answer the same.
  if (gate.data === "ok") await (await userDb()).auth.resetPasswordForEmail(email);
  await sleep(MIN_REQUEST_MS - (Date.now() - started));
  return { ok: true };
}

/** Checks the code, sets the new password, signs out other devices and keeps this one signed in. */
export async function resetPassword(form: FormData): Promise<ResetResult> {
  const email = text(form, "email").toLowerCase();
  const code = text(form, "code");
  const password = String(form.get("pw") ?? "");
  // Check everything we can before the code is tried: a code works once.
  if (!/^\d{6}$/.test(code)) return { error: "errCodeShort", field: "code" };
  if (password.length < 8) return { error: "errResetPasswordShort", field: "pw" };
  if (password !== String(form.get("pw2") ?? "")) return { error: "errResetMismatch", field: "pw2" };

  const key = hash(email);
  const gate = await adminDb().rpc("reset_attempt", { p_email: key });
  if (gate.error) throw new Error("reset gate failed");
  if (gate.data === "expired") return { error: "errCodeExpired" };
  if (gate.data === "locked") return { error: "errCodeLocked" };

  const db = await userDb();
  const verified = await db.auth.verifyOtp({ email, token: code, type: "recovery" });
  if (verified.error) {
    if (verified.error.name === "AuthRetryableFetchError") throw new Error("auth unreachable");
    return { error: "errCodeWrong", field: "code" };
  }
  await adminDb().rpc("reset_done", { p_email: key });
  const updated = await db.auth.updateUser({ password });
  if (updated.error) {
    await db.auth.signOut({ scope: "local" });
    return { error: "errPasswordChangeFailed" };
  }
  await db.auth.signOut({ scope: "others" });
  return { done: true };
}
