import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let b: TestUser;
let tokA: string;
let tokB: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (tok: string, method: string, path: string, body?: unknown) =>
  app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
const secret = "sk-test-SECRET-1234";

describe.skipIf(!hasSupabase)("AI keys endpoints", () => {
  beforeAll(async () => {
    process.env.AI_KEYS_SECRET = "int-test-secret-16+chars";
    a = await createTestUser();
    b = await createTestUser();
    tokA = (await a.client.auth.getSession()).data.session!.access_token;
    tokB = (await b.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    await a?.remove();
    await b?.remove();
  });

  it("add → list shows last 4 only; first key is active", async () => {
    const res = await call(tokA, "POST", "/me/ai-keys", { provider: "openai", model: "gpt-x", key: secret });
    expect(res.status).toBe(201);
    const added = await json(res);
    expect(added).toMatchObject({ provider: "openai", last4: "1234", active: true });
    const text = await (await call(tokA, "GET", "/me/ai-keys")).text();
    expect(text).not.toContain(secret);
    expect(JSON.parse(text)).toHaveLength(1);
  });

  it("blocks a private base URL for provider other", async () => {
    const res = await call(tokA, "POST", "/me/ai-keys", { provider: "other", model: "m", key: secret, baseUrl: "https://127.0.0.1/v1" });
    expect(res.status).toBe(400);
  });

  it("switches the active key, changes the model, and keeps keys private per user", async () => {
    const second = await json(await call(tokA, "POST", "/me/ai-keys", { provider: "gemini", model: "g", key: "AIza-other-5678" }));
    expect(second.active).toBe(false);
    expect((await call(tokA, "PUT", `/me/ai-keys/${second.id}/active`)).status).toBe(204);
    expect((await call(tokA, "PATCH", `/me/ai-keys/${second.id}`, { model: "g2" })).status).toBe(204);
    const list = await json(await call(tokA, "GET", "/me/ai-keys"));
    expect(list.filter((k: { active: boolean }) => k.active)).toHaveLength(1);
    expect(list.find((k: { id: string }) => k.id === second.id)).toMatchObject({ active: true, model: "g2" });
    expect(await json(await call(tokB, "GET", "/me/ai-keys"))).toEqual([]);
    expect((await call(tokB, "PUT", `/me/ai-keys/${second.id}/active`)).status).toBe(404);
  });

  it("allows at most 5 keys, and delete removes one", async () => {
    for (let i = 0; i < 3; i++) await call(tokA, "POST", "/me/ai-keys", { provider: "claude", model: "c", key: `key-number-000${i}` });
    expect((await call(tokA, "POST", "/me/ai-keys", { provider: "claude", model: "c", key: "key-number-9999" })).status).toBe(400);
    const list = await json(await call(tokA, "GET", "/me/ai-keys"));
    expect(list).toHaveLength(5);
    expect((await call(tokA, "DELETE", `/me/ai-keys/${list[0].id}`)).status).toBe(204);
    expect(await json(await call(tokA, "GET", "/me/ai-keys"))).toHaveLength(4);
  });
});
