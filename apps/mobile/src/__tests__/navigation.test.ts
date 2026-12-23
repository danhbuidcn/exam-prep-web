import { describe, expect, it } from "@jest/globals";

import {
  authCallbackUrl,
  googleAuthRequest,
  MAX_LOAD_RETRIES,
  nativeSignInScript,
  shouldRetryLoad,
  staysInApp,
} from "@/features/web/navigation";

const app = "https://exam-prep-one-phi.vercel.app";

describe("staysInApp", () => {
  it("keeps the app's own pages", () => {
    expect(staysInApp(`${app}/ielts/plan/today`, app)).toBe(true);
  });
  it("keeps sign-in hosts so Google and Supabase login can finish", () => {
    expect(staysInApp("https://accounts.google.com/o/oauth2/v2/auth", app)).toBe(true);
    expect(staysInApp("https://abc.supabase.co/auth/v1/authorize", app)).toBe(true);
  });
  it("opens other sites outside the app", () => {
    expect(staysInApp("https://example.com/", app)).toBe(false);
    expect(staysInApp("mailto:a@b.c", app)).toBe(false);
  });
  it("allows about and blob pages", () => {
    expect(staysInApp("about:blank", app)).toBe(true);
  });
});

describe("shouldRetryLoad", () => {
  it("retries a failed first load a few times, then gives up", () => {
    expect(shouldRetryLoad(0)).toBe(true);
    expect(shouldRetryLoad(MAX_LOAD_RETRIES - 1)).toBe(true);
    expect(shouldRetryLoad(MAX_LOAD_RETRIES)).toBe(false);
  });
});

describe("googleAuthRequest", () => {
  const authorize = `https://abc.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(`${app}/auth/callback?next=/ielts/plan`)}&code_challenge=xyz`;
  it("redirects the Supabase Google authorize URL to the app deep link and keeps next", () => {
    const result = googleAuthRequest(authorize);
    expect(result?.next).toBe("/ielts/plan");
    const url = new URL(result!.url);
    expect(url.searchParams.get("redirect_to")).toBe("examprep://auth/callback");
    expect(url.searchParams.get("code_challenge")).toBe("xyz");
  });
  it("ignores other URLs", () => {
    expect(googleAuthRequest(`${app}/login`)).toBeNull();
    expect(googleAuthRequest("https://abc.supabase.co/auth/v1/authorize?provider=github")).toBeNull();
    expect(googleAuthRequest("https://evil.com/auth/v1/authorize?provider=google")).toBeNull();
  });
  it("falls back to / for an unsafe next", () => {
    const bad = `https://abc.supabase.co/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(`${app}/auth/callback?next=//evil.com`)}`;
    expect(googleAuthRequest(bad)?.next).toBe("/");
  });
});

describe("authCallbackUrl", () => {
  it("turns the deep link into the web callback with the code", () => {
    expect(authCallbackUrl("examprep://auth/callback?code=a+b", app, "/ielts/plan")).toBe(
      `${app}/auth/callback?code=a%20b&next=%2Fielts%2Fplan`,
    );
  });
  it("rejects links without a code or from another path", () => {
    expect(authCallbackUrl("examprep://auth/callback?error=access_denied", app, "/")).toBeNull();
    expect(authCallbackUrl("examprep://other?code=1", app, "/")).toBeNull();
    expect(authCallbackUrl("https://evil.com/?code=1", app, "/")).toBeNull();
  });
});

describe("nativeSignInScript", () => {
  it("posts the token with the app header and escapes quotes in token and next", () => {
    const script = nativeSignInScript('a"b', '/x"y');
    expect(script).toContain('"x-exam-app":"1"');
    expect(script).toContain('idToken:"a\\"b"');
    expect(script).toContain('"/x\\"y"');
    expect(script).toContain('"/login"');
  });
});

describe("googleAuthRequest next", () => {
  it("drops a next path with a backslash (browsers read /\\host as //host)", () => {
    const redirect = encodeURIComponent(`${app}/auth/callback?next=${encodeURIComponent("/\\evil.com")}`);
    const url = `https://x.supabase.co/auth/v1/authorize?provider=google&redirect_to=${redirect}`;
    expect(googleAuthRequest(url)?.next).toBe("/");
  });
});
