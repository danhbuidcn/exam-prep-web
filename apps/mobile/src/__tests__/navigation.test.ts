import { describe, expect, it } from "@jest/globals";

import { MAX_LOAD_RETRIES, shouldRetryLoad, staysInApp } from "@/features/web/navigation";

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
