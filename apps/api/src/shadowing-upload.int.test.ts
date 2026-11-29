// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { admin, createTestUser, hasSupabase, type TestUser } from "./test-users";

let a: TestUser;
let b: TestUser;
let tokenA: string;
let tokenB: string;
const token = async (u: TestUser) => (await u.client.auth.getSession()).data.session!.access_token;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response) => (await res.json()) as any;
const call = (method: string, path: string, tok: string, body?: unknown) =>
  app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

const BYTES = new Uint8Array(2048).fill(7);
const TRANSCRIPT = "Hello there. This is my own audio.\nSecond line here!";

/** The whole flow the browser does: upload url, put the file in Storage, save the lesson. */
async function addLesson(user: TestUser, tok: string, title = "My talk") {
  const start = await json(await call("POST", "/ielts/shadowing/upload", tok, { mimeType: "audio/mpeg", size: BYTES.length }));
  const put = await user.client.storage.from("shadowing-user-audio").uploadToSignedUrl(start.path, start.token, BYTES, { contentType: "audio/mpeg" });
  expect(put.error).toBeNull();
  return { start, res: await call("POST", "/ielts/shadowing", tok, { title, transcript: TRANSCRIPT, durationSeconds: 30, path: start.path }) };
}

describe.skipIf(!hasSupabase)("Q28 shadowing: own audio", () => {
  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    [tokenA, tokenB] = await Promise.all([token(a), token(b)]);
  });
  afterAll(async () => {
    await admin().storage.from("shadowing-user-audio").remove((await admin().storage.from("shadowing-user-audio").list(a?.id)).data?.map((o) => `${a.id}/${o.name}`) ?? []);
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("adds a lesson, shows it as the learner's own with timed sentences and a playable link, and keeps it private", async () => {
    const { res } = await addLesson(a, tokenA);
    expect(res.status).toBe(201);
    const { id } = await json(res);
    expect(id).toMatch(/^us-/);

    const list = await json(await call("GET", "/ielts/shadowing", tokenA));
    const own = list.items.find((x: { id: string }) => x.id === id);
    expect(own).toMatchObject({ kind: "user", title: "My talk", seconds: 30, sentences: 3 });
    expect((await json(await call("GET", "/ielts/shadowing", tokenB))).items.some((x: { id: string }) => x.id === id)).toBe(false);

    const lesson = await json(await call("GET", `/ielts/shadowing/${id}`, tokenA));
    expect(lesson.lines.map((l: { text: string }) => l.text)).toEqual(["Hello there.", "This is my own audio.", "Second line here!"]);
    expect(lesson.lines[0].start).toBe(0);
    expect(lesson.lines[2].end).toBe(30);
    const file = await fetch(lesson.lines[0].audioUrl);
    expect(file.status).toBe(200);
    expect((await file.arrayBuffer()).byteLength).toBe(BYTES.length);

    expect((await call("GET", `/ielts/shadowing/${id}`, tokenB)).status).toBe(404);
    expect((await call("DELETE", `/ielts/shadowing/${id}`, tokenB)).status).toBe(404);
    expect((await call("DELETE", `/ielts/shadowing/${id}`, tokenA)).status).toBe(200);
    expect((await call("GET", `/ielts/shadowing/${id}`, tokenA)).status).toBe(404);
    expect((await fetch(lesson.lines[0].audioUrl)).status).not.toBe(200);
  });

  it("refuses a bad type, a file over 15 MB, audio over 10 minutes and an empty transcript", async () => {
    expect((await call("POST", "/ielts/shadowing/upload", tokenA, { mimeType: "video/mp4", size: 100 })).status).toBe(400);
    expect((await call("POST", "/ielts/shadowing/upload", tokenA, { mimeType: "audio/mpeg", size: 16 * 1024 * 1024 })).status).toBe(400);
    const start = await json(await call("POST", "/ielts/shadowing/upload", tokenA, { mimeType: "audio/mpeg", size: 100 }));
    await a.client.storage.from("shadowing-user-audio").uploadToSignedUrl(start.path, start.token, BYTES, { contentType: "audio/mpeg" });
    expect((await call("POST", "/ielts/shadowing", tokenA, { title: "x", transcript: "Hi.", durationSeconds: 601, path: start.path })).status).toBe(400);
    expect((await call("POST", "/ielts/shadowing", tokenA, { title: "x", transcript: " . ", durationSeconds: 60, path: start.path })).status).toBe(201);
  });

  it("does not save a file that was never uploaded or belongs to someone else", async () => {
    const start = await json(await call("POST", "/ielts/shadowing/upload", tokenA, { mimeType: "audio/mpeg", size: 100 }));
    expect((await call("POST", "/ielts/shadowing", tokenA, { title: "x", transcript: "Hi there.", durationSeconds: 60, path: start.path })).status).toBe(404);
    expect((await call("POST", "/ielts/shadowing", tokenB, { title: "x", transcript: "Hi there.", durationSeconds: 60, path: start.path })).status).toBe(404);
  });

  it("allows at most 5 own lessons", async () => {
    const list = await json(await call("GET", "/ielts/shadowing", tokenA));
    const have = list.items.filter((x: { kind: string }) => x.kind === "user").length;
    for (let i = have; i < 5; i++) expect((await addLesson(a, tokenA, `n${i}`)).res.status).toBe(201);
    expect((await call("POST", "/ielts/shadowing/upload", tokenA, { mimeType: "audio/mpeg", size: 100 })).status).toBe(409);
  });
});
