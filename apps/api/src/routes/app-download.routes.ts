import type { Hono } from "hono";
import type { Env } from "../middleware/auth";

const LATEST_RELEASE_APK_IN_PUBLIC_DOWNLOAD_REPO =
  "https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk";

export const appDownload = () =>
  new Response(null, { status: 302, headers: { "cache-control": "no-store", location: LATEST_RELEASE_APK_IN_PUBLIC_DOWNLOAD_REPO } });

export function mountAppDownload(app: Hono<Env>) {
  app.get("/app-download", () => appDownload());
}
