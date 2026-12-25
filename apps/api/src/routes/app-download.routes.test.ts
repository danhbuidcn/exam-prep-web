import { describe, expect, it } from "vitest";
import { appDownload } from "./app-download.routes";

const LATEST = "https://github.com/danhbuidcn/exam-prep-download/releases/latest/download/exam-prep.apk";

describe("GET /app-download", () => {
  it("302 to the fixed latest-release asset of the public download repo, never cached", () => {
    const res = appDownload();
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(LATEST);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});
