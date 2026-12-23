import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = { signInWithIdToken: vi.fn() };
vi.mock("@/shared/server", () => ({ userDb: async () => ({ auth }) }));

import { POST } from "./route";

const call = (body: unknown, headers: Record<string, string> = { "x-exam-app": "1" }) =>
  POST(new Request("http://localhost/auth/native-google", { method: "POST", headers, body: JSON.stringify(body) }) as never);

beforeEach(() => vi.resetAllMocks());

describe("POST /auth/native-google", () => {
  it("signs in with the Google ID token", async () => {
    auth.signInWithIdToken.mockResolvedValue({ error: null });
    const res = await call({ idToken: "tok" });
    expect(res.status).toBe(200);
    expect(auth.signInWithIdToken).toHaveBeenCalledWith({ provider: "google", token: "tok" });
  });
  it("rejects a call without the app header", async () => {
    expect((await call({ idToken: "tok" }, {})).status).toBe(403);
    expect(auth.signInWithIdToken).not.toHaveBeenCalled();
  });
  it("rejects a missing token", async () => {
    expect((await call({})).status).toBe(400);
    expect(auth.signInWithIdToken).not.toHaveBeenCalled();
  });
  it("returns 401 when Supabase refuses the token", async () => {
    auth.signInWithIdToken.mockResolvedValue({ error: { message: "bad" } });
    expect((await call({ idToken: "x" })).status).toBe(401);
  });
});
