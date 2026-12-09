import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = {
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signInWithOAuth: vi.fn(),
};
vi.mock("@/shared/server", async (importOriginal) => ({ ...(await importOriginal<object>()), ...{ userDb: async () => ({ auth }) } }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: "localhost:3100" }) }));

import { changePassword, requestPasswordReset, signIn, signInWithGoogle, signOut, signUp } from "./auth-actions";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

beforeEach(() => vi.resetAllMocks());

describe("signUp", () => {
  it("rejects a short password without calling Supabase", async () => {
    const res = await signUp(form({ email: "a@b.co", password: "short", terms: "on" }));
    expect(res).toEqual({ error: "errPasswordShort" });
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it("needs the terms tick and creates no account without it", async () => {
    const res = await signUp(form({ email: "a@b.co", password: "longenough" }));
    expect(res).toEqual({ error: "errTermsRequired" });
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it("redirects home when a session is returned", async () => {
    auth.signUp.mockResolvedValue({ data: { session: {} }, error: null });
    await expect(signUp(form({ email: "a@b.co", password: "longenough", terms: "on" }))).rejects.toThrow("REDIRECT:/");
  });

  it("sends the ticked consents as user metadata for the database trigger", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null });
    const res = await signUp(form({ email: "a@b.co", password: "longenough", terms: "on", voice: "on" }));
    expect(res).toEqual({ info: "infoConfirmEmail" });
    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ options: { data: { consent_terms: true, consent_voice: true, policy_version: "2026-11" } } }),
    );
  });
});

describe("signUp errors", () => {
  it("hides the raw Supabase error", async () => {
    auth.signUp.mockResolvedValue({ data: {}, error: { message: "User already registered" } });
    expect(await signUp(form({ email: "a@b.co", password: "longenough", terms: "on" }))).toEqual({
      error: "errSignUpFailed",
    });
  });
});

describe("signIn", () => {
  it("returns the exact message for wrong credentials", async () => {
    auth.signInWithPassword.mockResolvedValue({ data: {}, error: { message: "Invalid login credentials" } });
    expect(await signIn(form({ email: "a@b.co", password: "wrongpass1" }))).toEqual({
      error: "errBadCredentials",
    });
  });

  it("redirects to a safe next path and ignores external ones", async () => {
    auth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
    await expect(signIn(form({ email: "a@b.co", password: "longenough", next: "/ielts/dashboard" }))).rejects.toThrow(
      "REDIRECT:/ielts/dashboard",
    );
    await expect(signIn(form({ email: "a@b.co", password: "longenough", next: "//evil.com" }))).rejects.toThrow("REDIRECT:/");
    await expect(signIn(form({ email: "a@b.co", password: "longenough", next: "/\\evil.com" }))).rejects.toThrow("REDIRECT:/");
  });
});

describe("signInWithGoogle", () => {
  it("sends the browser to Google with a callback that keeps a safe next path", async () => {
    auth.signInWithOAuth.mockResolvedValue({ data: { url: "https://accounts.google.com/x" }, error: null });
    await expect(signInWithGoogle(form({ next: "/ielts/plan" }))).rejects.toThrow("REDIRECT:https://accounts.google.com/x");
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "http://localhost:3100/auth/callback?next=%2Fielts%2Fplan" },
    });
  });

  it("drops an off-site next path", async () => {
    auth.signInWithOAuth.mockResolvedValue({ data: { url: "https://accounts.google.com/x" }, error: null });
    await expect(signInWithGoogle(form({ next: "//evil.com" }))).rejects.toThrow("REDIRECT:");
    expect(auth.signInWithOAuth.mock.calls[0][0].options.redirectTo).toBe("http://localhost:3100/auth/callback?next=%2F");
  });

  it("returns an error key when the provider is off", async () => {
    auth.signInWithOAuth.mockResolvedValue({ data: { url: null }, error: { message: "provider is not enabled" } });
    expect(await signInWithGoogle(form({}))).toEqual({ error: "errGoogleFailed" });
  });
});

describe("requestPasswordReset and signOut", () => {
  it("sends a reset mail pointing at the callback", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    const res = await requestPasswordReset(form({ email: "a@b.co" }));
    expect(res.error).toBeUndefined();
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("a@b.co", {
      redirectTo: "http://localhost:3100/auth/callback?next=/account",
    });
  });

  it("signs out and redirects to login", async () => {
    auth.signOut.mockResolvedValue({ error: null });
    await expect(signOut()).rejects.toThrow("REDIRECT:/login");
  });
});

describe("changePassword", () => {
  it("rejects a short password without calling Supabase", async () => {
    const res = await changePassword(form({ password: "short", confirm: "short" }));
    expect(res).toEqual({ error: "errPasswordShort" });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("rejects when the two passwords differ", async () => {
    const res = await changePassword(form({ password: "longenough1", confirm: "longenough2" }));
    expect(res).toEqual({ error: "errPasswordMismatch" });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("updates the password", async () => {
    auth.updateUser.mockResolvedValue({ data: {}, error: null });
    const res = await changePassword(form({ password: "longenough1", confirm: "longenough1" }));
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "longenough1" });
    expect(res).toEqual({ info: "infoPasswordChanged" });
  });

  it("reports a Supabase error", async () => {
    auth.updateUser.mockResolvedValue({ data: {}, error: { message: "x" } });
    const res = await changePassword(form({ password: "longenough1", confirm: "longenough1" }));
    expect(res).toEqual({ error: "errPasswordChangeFailed" });
  });
});
