import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = { resetPasswordForEmail: vi.fn(), verifyOtp: vi.fn(), updateUser: vi.fn(), signOut: vi.fn() };
const rpc = vi.fn();
vi.mock("@/shared/server", async (importOriginal) => ({ ...(await importOriginal<object>()), ...{ userDb: async () => ({ auth }) } }));
vi.mock("@exam-prep/core/src/platform/database/supabase-admin", () => ({ db: () => ({ rpc }) }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "1.2.3.4" }) }));

import { requestResetCode, resetPassword } from "./reset-actions";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const good = { email: "a@b.co", code: "123456", pw: "longenough", pw2: "longenough" };

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ["setTimeout", "Date"] });
});

async function request(email: string) {
  const p = requestResetCode(form({ email }));
  await vi.advanceTimersByTimeAsync(2000);
  return p;
}

describe("requestResetCode", () => {
  it("sends the code when the gate says ok", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    expect(await request("A@b.co")).toEqual({ ok: true });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("a@b.co");
  });

  it.each(["wait", "limited"])("sends nothing on '%s' but answers the same", async (gate) => {
    rpc.mockResolvedValue({ data: gate, error: null });
    expect(await request("a@b.co")).toEqual({ ok: true });
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("gives the same answer for an email with no account", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    auth.resetPasswordForEmail.mockResolvedValue({ error: { message: "user not found" } });
    expect(await request("nobody@b.co")).toEqual({ ok: true });
  });

  it("rejects a bad email without touching the gate", async () => {
    expect(await request("nope")).toEqual({ error: "errEmailInvalid", field: "email" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("does not store the plain email or ip", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    await request("a@b.co");
    const args = JSON.stringify(rpc.mock.calls[0]);
    expect(args).not.toContain("a@b.co");
    expect(args).not.toContain("1.2.3.4");
  });
});

describe("resetPassword", () => {
  it("rejects bad input before the code is tried", async () => {
    expect(await resetPassword(form({ ...good, code: "12" }))).toEqual({ error: "errCodeShort", field: "code" });
    expect(await resetPassword(form({ ...good, pw: "short", pw2: "short" }))).toEqual({ error: "errResetPasswordShort", field: "pw" });
    expect(await resetPassword(form({ ...good, pw2: "different1" }))).toEqual({ error: "errResetMismatch", field: "pw2" });
    expect(rpc).not.toHaveBeenCalled();
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it.each([
    ["expired", "errCodeExpired"],
    ["locked", "errCodeLocked"],
  ])("stops on '%s' without checking the code", async (gate, error) => {
    rpc.mockResolvedValue({ data: gate, error: null });
    expect(await resetPassword(form(good))).toEqual({ error });
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("reports a wrong code", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    auth.verifyOtp.mockResolvedValue({ error: { name: "AuthApiError" } });
    expect(await resetPassword(form(good))).toEqual({ error: "errCodeWrong", field: "code" });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("changes the password and signs out other devices on a right code", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    auth.verifyOtp.mockResolvedValue({ error: null });
    auth.updateUser.mockResolvedValue({ error: null });
    expect(await resetPassword(form(good))).toEqual({ done: true });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "longenough" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "others" });
  });

  it("signs this device out when updateUser fails after the code is used", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    auth.verifyOtp.mockResolvedValue({ error: null });
    auth.updateUser.mockResolvedValue({ error: { message: "same password" } });
    expect(await resetPassword(form(good))).toEqual({ error: "errPasswordChangeFailed" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("throws on a network failure", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    auth.verifyOtp.mockResolvedValue({ error: { name: "AuthRetryableFetchError" } });
    await expect(resetPassword(form(good))).rejects.toThrow();
  });
});
