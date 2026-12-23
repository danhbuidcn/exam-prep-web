import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

// Logged-out visitor: Supabase finds no session.
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getClaims: async () => ({ data: null }) } }),
}));

import { middleware } from "../middleware";

const run = (path: string, method = "GET") => middleware(new NextRequest(`http://localhost${path}`, { method }));

describe("middleware for a logged-out visitor", () => {
  it("lets the app's Google sign-in call through (a first-time Google user has no session yet)", async () => {
    const res = await run("/auth/native-google", "POST");
    expect(res.headers.get("location")).toBeNull();
  });
  it("lets the browser Google callback through", async () => {
    expect((await run("/auth/callback?code=x")).headers.get("location")).toBeNull();
  });
  it("sends a private page to /login", async () => {
    expect((await run("/settings")).headers.get("location")).toBe("http://localhost/login?next=%2Fsettings");
  });
});
