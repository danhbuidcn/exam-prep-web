import { describe, expect, it } from "@jest/globals";

import { checkVersion, needsUpdate } from "@/features/version/check";

const info = { latestVersion: "1.1.0", minVersionCode: 2, updateUrl: "https://x/app.apk" };

describe("needsUpdate", () => {
  it("is true only when the build number is below the minimum", () => {
    expect(needsUpdate(1, info)).toBe(true);
    expect(needsUpdate(2, info)).toBe(false);
    expect(needsUpdate(3, info)).toBe(false);
  });
});

describe("checkVersion", () => {
  it("asks for an update with the link when the build is too old", async () => {
    expect(await checkVersion(async () => info, 1)).toEqual({ kind: "update", latestVersion: "1.1.0", updateUrl: "https://x/app.apk" });
  });
  it("lets a current build in", async () => {
    expect(await checkVersion(async () => info, 2)).toEqual({ kind: "ok", latestVersion: "1.1.0" });
  });
  it("lets the user in when the check fails", async () => {
    expect(
      await checkVersion(async () => {
        throw new Error("offline");
      }, 0),
    ).toEqual({ kind: "ok", latestVersion: null });
  });
});
