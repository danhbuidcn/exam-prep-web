import { describe, expect, it } from "vitest";
import { app } from "./app";

describe("auth and errors (no database)", () => {
  it("health needs no token", async () => {
    const res = await app.request("/api/v1/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it.each([
    ["GET", "/api/v1/me"],
    ["PATCH", "/api/v1/me"],
    ["POST", "/api/v1/me/onboarding"],
    ["GET", "/api/v1/me/progress"],
    ["GET", "/api/v1/me/notifications"],
    ["POST", "/api/v1/me/notifications/read"],
    ["POST", "/api/v1/ai/run"],
    ["POST", "/api/v1/ielts/tools/grade-writing"],
    ["POST", "/api/v1/ielts/tools/sample-writing"],
  ])("%s %s without token → 401", async (method, path) => {
    const res = await app.request(path, { method });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: { code: "missing_bearer_token", message: "Missing bearer token" } });
  });

  it("unknown path → standard 404", async () => {
    const res = await app.request("/api/v1/nope");
    expect(res.status).toBe(404);
    expect(((await res.json()) as { error: { code: string } }).error.code).toBe("not_found");
  });
});
