import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { decryptKey, encryptKey } from "./key-crypto";
import { assertPublicHttps } from "./public-url";
import { OpenAiProvider } from "./http-providers";
import { AiError } from "./ai-provider";

beforeEach(() => {
  process.env.AI_KEYS_SECRET = "test-secret-at-least-16-chars";
});
afterEach(() => vi.unstubAllGlobals());

describe("key-crypto", () => {
  it("round-trips and does not store plain text", () => {
    const c = encryptKey("sk-abc123456789");
    expect(c).not.toContain("abc123");
    expect(decryptKey(c)).toBe("sk-abc123456789");
  });
  it("fails with a wrong secret", () => {
    const c = encryptKey("sk-abc123456789");
    process.env.AI_KEYS_SECRET = "another-secret-16-chars!!";
    expect(() => decryptKey(c)).toThrow();
  });
});

describe("assertPublicHttps", () => {
  for (const bad of [
    "http://example.com/v1",
    "https://127.0.0.1/v1",
    "https://10.1.2.3/v1",
    "https://localhost/v1",
    "https://user:pw@example.com/v1",
    "https://192.168.0.5/v1",
    "https://[::ffff:127.0.0.1]/v1",
    "https://[::ffff:a9fe:a9fe]/v1",
    "https://[64:ff9b::7f00:1]/v1",
  ]) {
    it(`blocks ${bad}`, async () => {
      await expect(assertPublicHttps(bad)).rejects.toThrow();
    });
  }
  it("accepts a public https IP", async () => {
    await expect(assertPublicHttps("https://8.8.8.8/v1")).resolves.toContain("8.8.8.8");
  });
});

describe("http providers", () => {
  const schema = z.object({ band: z.number() });
  const req = { model: "grade" as const, system: "s", prompt: "p", schema };
  const reply = (status: number, body: unknown) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(body), { status })),
    );

  it("429 → quota, 401 → config", async () => {
    reply(429, {});
    await expect(new OpenAiProvider("k", "m").generateJson(req)).rejects.toMatchObject({ code: "quota" });
    reply(401, {});
    await expect(new OpenAiProvider("k", "m").generateJson(req)).rejects.toMatchObject({ code: "config" });
  });
  it("reads JSON wrapped in a code fence", async () => {
    reply(200, { choices: [{ message: { content: '```json\n{"band": 6.5}\n```' } }] });
    expect(await new OpenAiProvider("k", "m").generateJson(req)).toEqual({ band: 6.5 });
  });
  it("never puts the key in an error", async () => {
    reply(500, {});
    const err = await new OpenAiProvider("sk-secret-value", "m").generateJson(req).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AiError);
    expect(String((err as Error).message)).not.toContain("sk-secret-value");
  });
});
