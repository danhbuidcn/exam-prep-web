import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hasContentDb } from "../../platform/database/content-client";
import { admin, createTestUser, hasSupabase, type TestUser } from "../../test/users";
import type { UserContext } from "../../platform/user-context";
import { fixtureTranscriber, setTranscriber } from "./infrastructure/speech";
import {
  finishSpeaking,
  listSpeaking,
  refreshSpeaking,
  saveAnswer,
  skipAnswer,
  speakingForTaking,
  speakingResult,
  spinImpromptu,
  startImpromptu,
  startSpeaking,
} from "./index";

const ready = hasSupabase && hasContentDb;

async function xpOf(userId: string, kind: string) {
  const { data } = await admin().from("xp_events").select("amount").eq("user_id", userId).eq("kind", kind);
  return (data ?? []).reduce((a, r) => a + r.amount, 0);
}

describe.skipIf(!ready)("speaking services (local Supabase)", () => {
  let a: TestUser;
  let b: TestUser;
  let ca: UserContext;
  let cb: UserContext;

  beforeAll(async () => {
    process.env.AI_PROVIDER = "fake";
    setTranscriber(fixtureTranscriber);
    await admin().from("ai_cache").delete().in("kind", ["grade_writing", "grade_speaking", "rewrite_check"]);
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    ca = { db: a.client, userId: a.id } as UserContext;
    cb = { db: b.client, userId: b.id } as UserContext;
  });
  afterAll(async () => {
    setTranscriber(undefined);
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("speaking: silent and short answers are not graded; one job for the sitting; result and +20 XP", async () => {
    const test = (await listSpeaking(ca)).tests[0];
    const { attemptId } = await startSpeaking(ca, { testId: test.id, parts: [1] });
    const { questions } = await speakingForTaking(ca, attemptId);
    expect(questions.length).toBe(6);
    const audio = new Uint8Array([26, 69, 223, 163, 1, 2, 3, 4]);
    const first = await saveAnswer(ca, attemptId, { index: 0, durationMs: 12000, silent: false, audio, mimeType: "audio/webm" });
    expect(first.status).toBe("transcribed");
    expect(first.metrics!.wpm).toBeGreaterThan(0);
    expect(
      (await saveAnswer(ca, attemptId, { index: 1, durationMs: 3000, silent: true, audio: null, mimeType: "audio/webm" })).status,
    ).toBe("silent");
    await skipAnswer(ca, attemptId, 2);
    await expect(
      saveAnswer(cb, attemptId, { index: 3, durationMs: 1000, silent: true, audio: null, mimeType: "audio/webm" }),
    ).rejects.toThrow();

    const done = await finishSpeaking(ca, attemptId);
    expect(done.xp).toBe(20);
    expect((await finishSpeaking(ca, attemptId)).xp).toBe(0);
    const result = await refreshSpeaking(ca, attemptId);
    expect(result.state).toBe("done");
    expect(result.feedback!.result.pronunciation_basis).toBe("transcript");
    expect(result.answers.find((x) => x.index === 1)!.status).toBe("silent");
    expect(result.answers.find((x) => x.index === 4)!.status).toBe("skipped");
    await expect(speakingResult(cb, attemptId)).rejects.toThrow();
    const { data: files } = await admin().storage.from("speaking-audio").list(`${a.id}/${attemptId}`);
    expect(files?.map((f) => f.name)).toEqual(["0.webm"]);
    expect(await xpOf(a.id, "speaking_submit")).toBe(20);

    const retake = await startSpeaking(ca, { testId: test.id, parts: [1] });
    expect(retake.attemptId).not.toBe(attemptId);
    expect((await finishSpeaking(ca, retake.attemptId)).xp).toBe(0);
    expect(await xpOf(a.id, "speaking_submit")).toBe(20);
  });

  it("speaking without speech to text: answer saved as waiting, result says waiting; nothing gradable → none", async () => {
    setTranscriber(null);
    try {
      const test = (await listSpeaking(ca)).tests[1];
      const { attemptId } = await startSpeaking(ca, { testId: test.id, parts: [2] });
      const saved = await saveAnswer(ca, attemptId, {
        index: 0,
        durationMs: 40000,
        silent: false,
        audio: new Uint8Array([1, 2, 3]),
        mimeType: "audio/webm",
      });
      expect(saved.status).toBe("waiting_whisper");
      await finishSpeaking(ca, attemptId);
      expect((await refreshSpeaking(ca, attemptId)).state).toBe("waiting_whisper");
      setTranscriber(fixtureTranscriber);
      expect((await refreshSpeaking(ca, attemptId)).state).toBe("done");

      const other = await startSpeaking(ca, { testId: test.id, parts: [3] });
      await finishSpeaking(ca, other.attemptId);
      expect((await refreshSpeaking(ca, other.attemptId)).state).toBe("none");
    } finally {
      setTranscriber(fixtureTranscriber);
    }
  });

  it("impromptu: spin avoids the last 5 topics", async () => {
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      const topic = await spinImpromptu(ca, { part: 1 });
      expect(seen.slice(-5)).not.toContain(topic.id);
      seen.push(topic.id);
      await startImpromptu(ca, topic.id);
    }
  });
});
