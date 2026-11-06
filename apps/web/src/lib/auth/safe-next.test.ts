import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/ielts/dashboard")).toBe("/ielts/dashboard");
    expect(safeNext("/settings?tab=a")).toBe("/settings?tab=a");
  });

  it.each(["//evil.com", "/\\evil.com", "https://evil.com", "/%5Cevil.com", "/%5cevil.com", "/%2F%2Fevil.com", "", "evil.com"])(
    "falls back to / for %j",
    (bad) => {
      expect(safeNext(bad)).toBe("/");
    },
  );

  it("falls back to / for missing values and bad encoding", () => {
    expect(safeNext(null)).toBe("/");
    expect(safeNext(undefined)).toBe("/");
    expect(safeNext("/%E0%A4%A")).toBe("/");
  });
});
