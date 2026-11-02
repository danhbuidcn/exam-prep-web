"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/safe-next";
import { userDb } from "@/lib/db/session";

export type AuthResult = { error?: string; info?: string };

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function signIn(form: FormData): Promise<AuthResult> {
  const { error } = await (await userDb()).auth.signInWithPassword({
    email: text(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: "Email hoặc mật khẩu không đúng" };
  redirect(safeNext(text(form, "next")));
}

export async function signUp(form: FormData): Promise<AuthResult> {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "Mật khẩu tối thiểu 8 ký tự" };
  const { data, error } = await (await userDb()).auth.signUp({ email: text(form, "email"), password });
  if (error) return { error: "Không tạo được tài khoản. Hãy thử lại hoặc đăng nhập." };
  // Without a session the project requires email confirmation first.
  if (!data.session) return { info: "Kiểm tra email để xác nhận tài khoản." };
  redirect("/");
}

export async function requestPasswordReset(form: FormData): Promise<AuthResult> {
  const host = (await headers()).get("host");
  const proto = host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : "https";
  await (await userDb()).auth.resetPasswordForEmail(text(form, "email"), {
    redirectTo: `${proto}://${host}/auth/callback?next=/settings`,
  });
  // Same answer whether or not the address exists.
  return { info: "Nếu email tồn tại, bạn sẽ nhận được liên kết đặt lại mật khẩu." };
}

export async function signOut(): Promise<void> {
  await (await userDb()).auth.signOut();
  redirect("/login");
}
