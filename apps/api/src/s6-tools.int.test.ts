// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { createTestUser, hasSupabase, type TestUser } from "./test-users";

let user: TestUser;
let token: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const post = (path: string, body: unknown) =>
  app.request(`/api/v1${path}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
const essay = Array.from({ length: 30 }, (_, i) => `Remote work saves time number ${i}.`).join(" ");

describe.skipIf(!hasSupabase)("Q27 Writing tools endpoints", () => {
  beforeAll(async () => {
    process.env.AI_PROVIDER = "fake";
    user = await createTestUser();
    token = (await user.client.auth.getSession()).data.session!.access_token;
  });
  afterAll(async () => {
    delete process.env.AI_PROVIDER;
    await user?.remove();
  });

  it("needs a token", async () => {
    expect((await app.request("/api/v1/ielts/tools/grade-writing", { method: "POST" })).status).toBe(401);
  });

  it("grades a pasted essay", async () => {
    const res = await post("/ielts/tools/grade-writing", { prompt: "", text: essay });
    expect(res.status).toBe(200);
    const body = await json(res);
    expect(body.status).toBe("done");
    expect(body.result.wordCount).toBe(180);
    expect(body.result.bands.overall).toBeGreaterThan(0);
  });

  it("refuses an essay under the floor without asking AI", async () => {
    expect(await json(await post("/ielts/tools/grade-writing", { text: "too short" }))).toEqual({ status: "too_short", wordCount: 2 });
  });

  it("writes a sample, and rejects a prompt under 10 characters", async () => {
    const body = await json(await post("/ielts/tools/sample-writing", { prompt: "Is remote work good for everyone?", band: 8 }));
    expect(body.status).toBe("done");
    expect(body.result.wordCount).toBeGreaterThan(0);
    expect((await post("/ielts/tools/sample-writing", { prompt: "short" })).status).toBe(400);
  });
});
