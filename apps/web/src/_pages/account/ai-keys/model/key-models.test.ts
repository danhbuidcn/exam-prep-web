import { describe, expect, it } from "vitest";
import { validateKeyDraft } from "./key-models";

const ok = { provider: "gemini" as const, model: "gemini-3.5-flash-lite", baseUrl: "", key: "AIza12345678" };

describe("validateKeyDraft", () => {
  it("accepts a normal Gemini key", () => expect(validateKeyDraft(ok)).toBeNull());
  it("rejects a short key", () => expect(validateKeyDraft({ ...ok, key: "abc" })).toBe("aiKeys.errKey"));
  it("rejects an empty model", () => expect(validateKeyDraft({ ...ok, model: " " })).toBe("aiKeys.errModel"));
  it("needs an https address for 'other'", () => {
    expect(validateKeyDraft({ ...ok, provider: "other", baseUrl: "http://x.com/v1" })).toBe("aiKeys.errUrl");
    expect(validateKeyDraft({ ...ok, provider: "other", baseUrl: "https://x.com/v1" })).toBeNull();
  });
});
