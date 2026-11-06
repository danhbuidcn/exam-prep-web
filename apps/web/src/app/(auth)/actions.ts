"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/safe-next";
import { recordSignUpConsents } from "@/lib/api";
import { userDb } from "@/lib/db/session";
import { POLICY_VERSION } from "@exam-prep/shared";
import type { MessageKey } from "@/lib/i18n";

/** Message keys from `@/lib/i18n`; the form translates them. */
export type AuthResult = { error?: MessageKey; info?: MessageKey };

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function signIn(form: FormData): Promise<AuthResult> {
  const { error } = await (await userDb()).auth.signInWithPassword({
    email: text(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: "errBadCredentials" };
  redirect(safeNext(text(form, "next")));
}

export async function signUp(form: FormData): Promise<AuthResult> {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "errPasswordShort" };
  if (form.get("terms") !== "on") return { error: "errTermsRequired" };
  const voice = form.get("voice") === "on";
  const { data, error } = await (await userDb()).auth.signUp({
    email: text(form, "email"),
    password,
    // Kept for the case where email confirmation delays the first session (see /auth/callback).
    options: { data: { consent_voice: voice } },
  });
  if (error) return { error: "errSignUpFailed" };
  // Without a session the project requires email confirmation first.
  if (!data.session) return { info: "infoConfirmEmail" };
  await recordSignUpConsents(voice);
  redirect("/");
}

export async function requestPasswordReset(form: FormData): Promise<AuthResult> {
  const host = (await headers()).get("host");
  const proto = host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : "https";
  await (await userDb()).auth.resetPasswordForEmail(text(form, "email"), {
    redirectTo: `${proto}://${host}/auth/callback?next=/settings`,
  });
  // Same answer whether or not the address exists.
  return { info: "infoResetSent" };
}

export async function changePassword(form: FormData): Promise<AuthResult> {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "errPasswordShort" };
  if (password !== String(form.get("confirm") ?? "")) return { error: "errPasswordMismatch" };
  const { error } = await (await userDb()).auth.updateUser({ password });
  if (error) return { error: "errPasswordChangeFailed" };
  return { info: "infoPasswordChanged" };
}

export async function signOut(): Promise<void> {
  await (await userDb()).auth.signOut();
  redirect("/login");
}
