import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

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

describe("middleware with APP_ONLY=1", () => {
  const BROWSER = "Mozilla/5.0 (Linux; Android 14) Chrome/130.0.0.0 Mobile Safari/537.36";
  const call = (path: string, headers: Record<string, string> = {}) => middleware(new NextRequest(`http://localhost${path}`, { headers }));
  const withEnv = async (value: string | undefined, fn: () => Promise<void>) => {
    const old = process.env.APP_ONLY;
    if (value === undefined) delete process.env.APP_ONLY;
    else process.env.APP_ONLY = value;
    try {
      await fn();
    } finally {
      if (old === undefined) delete process.env.APP_ONLY;
      else process.env.APP_ONLY = old;
    }
  };

  it("blocks a normal browser with the app-only page and an APK link", () =>
    withEnv("1", async () => {
      const res = await call("/ielts/plan/today", { "user-agent": BROWSER });
      expect(res.status).toBe(403);
      expect(await res.text()).toContain("/api/v1/app-download");
    }));
  it("lets the app through (UA token), also on a deep page", () =>
    withEnv("1", async () => {
      const res = await call("/settings", { "user-agent": `${BROWSER} ExamPrepApp` });
      expect(res.status).toBe(307);
    }));
  it("keeps /api/v1, cron, static files and Google callbacks open to a browser", () =>
    withEnv("1", async () => {
      for (const [path, h] of [
        ["/api/v1/me", {}],
        ["/api/ai/run", { "x-cron-token": "t" }],
        ["/icon-192.png", {}],
        ["/auth/callback?code=x", {}],
      ] as const)
        expect((await call(path, { "user-agent": BROWSER, ...h })).status).not.toBe(403);
    }));
  it("opens only /terms and /privacy to a browser; /login and look-alikes stay blocked", () =>
    withEnv("1", async () => {
      for (const path of ["/terms", "/privacy"]) expect((await call(path, { "user-agent": BROWSER })).status).toBe(200);
      for (const path of ["/login", "/terms-x", "/terms/x"]) expect((await call(path, { "user-agent": BROWSER })).status).toBe(403);
      expect((await call("/login", { "user-agent": `${BROWSER} ExamPrepApp` })).status).toBe(200);
    }));
  it("sets an app cookie on an app request, also on a redirect", () =>
    withEnv("1", async () => {
      const res = await call("/settings", { "user-agent": `${BROWSER} ExamPrepApp` });
      expect(res.status).toBe(307);
      const cookie = res.headers.get("set-cookie") ?? "";
      expect(cookie).toMatch(/app_ok=1/);
      expect(cookie).toMatch(/HttpOnly/i);
      expect(cookie).toMatch(/Secure/i);
      expect(cookie).toMatch(/SameSite=lax/i);
    }));
  it("lets a request with the app cookie through even without the UA token (service worker fetch)", () =>
    withEnv("1", async () => {
      const res = await call("/settings", { "user-agent": BROWSER, cookie: "app_ok=1" });
      expect(res.status).toBe(307);
    }));
  it("still blocks a browser with a wrong cookie value", () =>
    withEnv("1", async () => {
      expect((await call("/settings", { "user-agent": BROWSER, cookie: "app_ok=0" })).status).toBe(403);
    }));
  it("blocked page has a self-heal script for the app and a button to the direct download path", () =>
    withEnv("1", async () => {
      const html = await (await call("/", { "user-agent": BROWSER })).text();
      expect(html).toContain("serviceWorker");
      expect(html).toContain("ExamPrepApp");
      expect(html).toContain('href="/api/v1/app-download"');
      expect(html).not.toContain("github.com");
    }));
  it("does nothing when APP_ONLY is off", () =>
    withEnv(undefined, async () => {
      expect((await call("/settings", { "user-agent": BROWSER })).status).not.toBe(403);
    }));
});
