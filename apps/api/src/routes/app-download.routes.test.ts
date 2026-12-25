import { describe, expect, it, vi } from "vitest";
import { appDownload } from "./app-download.routes";

const VERSION = { latestVersion: "1.0.3", minVersionCode: 17, updateUrl: null };
const PUBLIC_URL = "https://github.com/danhbuidcn/exam-prep-web/releases/download/v1.0.3/exam-prep-1.0.3-17.apk";
const SIGNED = "https://release-assets.githubusercontent.com/abc?sig=SECRET-SIGNATURE";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });

function githubFake(assetRedirect: Response = redirect(SIGNED)) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    if (u.endsWith("/releases/tags/v1.0.3"))
      return json({
        assets: [
          { id: 99, name: "other.apk" },
          { id: 7, name: "exam-prep-1.0.3-17.apk" },
        ],
      });
    if (u.endsWith("/releases/assets/7") && (init?.headers as Record<string, string>).accept === "application/octet-stream")
      return assetRedirect;
    return json({}, 404);
  });
}

const run = (over: Partial<Parameters<typeof appDownload>[0]> = {}) =>
  appDownload({
    readVersion: async () => VERSION,
    fetch: githubFake() as unknown as typeof fetch,
    token: "TOKEN",
    repo: "danhbuidcn/exam-prep-web",
    ...over,
  });

describe("GET /app-download", () => {
  it("with token: 302 to the signed link of the asset in app_config, never cached", async () => {
    const fetchFake = githubFake();
    const res = await run({ fetch: fetchFake as unknown as typeof fetch });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(SIGNED);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const sent = fetchFake.mock.calls.map(([, init]) => (init?.headers as Record<string, string>).authorization);
    expect(sent.every((h) => h === "Bearer TOKEN")).toBe(true);
    expect(fetchFake.mock.calls.every(([, init]) => init?.redirect !== "follow")).toBe(true);
  });

  it("without token: 302 to the public asset link, no GitHub API call", async () => {
    const fetchFake = githubFake();
    const res = await run({ token: undefined, fetch: fetchFake as unknown as typeof fetch });
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(PUBLIC_URL);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(fetchFake).not.toHaveBeenCalled();
  });

  it("GitHub error: 503 short JSON, no redirect, no token in body", async () => {
    const res = await run({ fetch: (async () => json({ message: "Bad credentials TOKEN" }, 401)) as unknown as typeof fetch });
    expect(res.status).toBe(503);
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.text()).not.toContain("TOKEN");
  });

  it("network failure: 503", async () => {
    const res = await run({
      fetch: (async () => {
        throw new Error("boom TOKEN");
      }) as unknown as typeof fetch,
    });
    expect(res.status).toBe(503);
    expect(await res.text()).not.toContain("TOKEN");
  });

  it("asset missing in the release: 503", async () => {
    const res = await run({ fetch: (async () => json({ assets: [] })) as unknown as typeof fetch });
    expect(res.status).toBe(503);
  });

  it("app_config missing or unreadable: 503, GitHub not called", async () => {
    const fetchFake = githubFake();
    const res = await run({
      readVersion: async () => {
        throw new Error("no row");
      },
      fetch: fetchFake as unknown as typeof fetch,
    });
    expect(res.status).toBe(503);
    expect(fetchFake).not.toHaveBeenCalled();
  });

  it.each([
    "https://evil.example/x.apk",
    "http://objects.githubusercontent.com/x",
    "https://githubusercontent.com.evil.example/x",
    "javascript:alert(1)",
  ])("foreign redirect host %s: 503", async (location) => {
    const res = await run({ fetch: githubFake(redirect(location)) as unknown as typeof fetch });
    expect(res.status).toBe(503);
    expect(res.headers.get("location")).toBeNull();
  });

  it.each([
    { latestVersion: "../../x", minVersionCode: 17 },
    { latestVersion: "1.0.3", minVersionCode: -1 },
    { latestVersion: "1.0.3/../../evil", minVersionCode: 17 },
  ])("odd app_config values %j: 503, no GitHub call", async (v) => {
    const fetchFake = githubFake();
    const res = await run({
      readVersion: async () => ({ ...v, updateUrl: null }),
      token: undefined,
      fetch: fetchFake as unknown as typeof fetch,
    });
    expect(res.status).toBe(503);
  });
});
