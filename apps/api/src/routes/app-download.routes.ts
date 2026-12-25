import { readAppVersion } from "@exam-prep/core";
import type { AppVersionInfo } from "@exam-prep/shared";
import type { Hono } from "hono";
import type { Env } from "../middleware/auth";

const DEFAULT_REPO = "danhbuidcn/exam-prep-web";
const NO_STORE = { "cache-control": "no-store" };

type Deps = {
  readVersion: () => Promise<AppVersionInfo>;
  fetch: typeof fetch;
  token: string | undefined;
  repo: string;
};

const fail = () =>
  new Response(JSON.stringify({ error: { code: "download_unavailable", message: "Download is unavailable right now" } }), {
    status: 503,
    headers: { ...NO_STORE, "content-type": "application/json" },
  });

const go = (location: string) => new Response(null, { status: 302, headers: { ...NO_STORE, location } });

function isGithubUrl(value: string | null): value is string {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && (url.hostname === "github.com" || url.hostname.endsWith(".githubusercontent.com"));
  } catch {
    return false;
  }
}

export async function appDownload({ readVersion, fetch, token, repo }: Deps): Promise<Response> {
  try {
    const { latestVersion, minVersionCode } = await readVersion();
    if (!/^\d+\.\d+\.\d+$/.test(latestVersion) || !Number.isInteger(minVersionCode) || minVersionCode < 0) return fail();
    const tag = `v${latestVersion}`;
    const file = `exam-prep-${latestVersion}-${minVersionCode}.apk`;
    if (!token) return go(`https://github.com/${repo}/releases/download/${tag}/${file}`);

    const headers = { authorization: `Bearer ${token}`, "x-github-api-version": "2022-11-28" };
    const release = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, {
      headers: { ...headers, accept: "application/vnd.github+json" },
      redirect: "error",
    });
    if (!release.ok) return fail();
    const assets = ((await release.json()) as { assets?: { id: number; name: string }[] }).assets ?? [];
    const asset = assets.find((a) => a.name === file);
    if (!asset) return fail();

    const signed = await fetch(`https://api.github.com/repos/${repo}/releases/assets/${asset.id}`, {
      headers: { ...headers, accept: "application/octet-stream" },
      redirect: "manual",
    });
    const location = signed.headers.get("location");
    return signed.status === 302 && isGithubUrl(location) ? go(location) : fail();
  } catch {
    return fail();
  }
}

export function mountAppDownload(app: Hono<Env>) {
  app.get("/app-download", () =>
    appDownload({
      readVersion: readAppVersion,
      fetch,
      token: process.env.GITHUB_RELEASE_TOKEN || undefined,
      repo: process.env.GITHUB_RELEASE_REPO || DEFAULT_REPO,
    }),
  );
}
