// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hasContentDb } from "../content/client";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";
import { readErrorLog, setReason } from "./error-log";
import { startAttempt, submitAttempt } from "./service";

const LISTENING_ID = "6b7731ae-691d-496a-b20d-31f171a6727a";

describe.skipIf(!hasSupabase || !hasContentDb)("error log", () => {
  let u: TestUser;
  let attemptId: string;
  const ctx = () => ({ db: u.client, userId: u.id });

  beforeAll(async () => {
    u = await createTestUser();
    const attempt = await startAttempt(ctx(), { testId: LISTENING_ID, mode: "drill", parts: [1] });
    attemptId = attempt.id;
    // Q1 wrong, Q2 correct, the rest blank. The "unknown word" rule needs S3 data, so a wrong answer defaults to "trap".
    await submitAttempt(ctx(), attemptId, { "ielts-l-a1-q1": { value: "Hargrave" }, "ielts-l-a1-q2": { value: "Linden" } }, 60);
  });
  afterAll(async () => {
    await u?.remove();
  });

  it("lists wrong and blank questions with a guessed reason", async () => {
    const log = await readErrorLog(ctx());
    expect(log).toHaveLength(9);
    expect(log.some((i) => i.number === 2)).toBe(false);
    const q1 = log.find((i) => i.number === 1)!;
    expect(q1).toMatchObject({ given: "Hargrave", correct: "Hargreaves", reason: "trap", auto: true });
    const q3 = log.find((i) => i.number === 3)!;
    expect(q3).toMatchObject({ given: "", reason: "time_out", auto: true, skill: "listening" });
    expect(q3.testTitle).toBe("Listening mẫu A · Test 1");
  });

  it("the learner can change a reason, and go back to the guess", async () => {
    await setReason(ctx(), attemptId, "ielts-l-a1-q1", "paraphrase");
    let q1 = (await readErrorLog(ctx())).find((i) => i.number === 1)!;
    expect(q1).toMatchObject({ reason: "paraphrase", auto: false });
    await setReason(ctx(), attemptId, "ielts-l-a1-q1", null);
    q1 = (await readErrorLog(ctx())).find((i) => i.number === 1)!;
    expect(q1).toMatchObject({ reason: "trap", auto: true });
  });

  it("another user sees nothing and cannot change it", async () => {
    const other = await createTestUser();
    try {
      expect(await readErrorLog({ db: other.client, userId: other.id })).toEqual([]);
      await expect(setReason({ db: other.client, userId: other.id }, attemptId, "ielts-l-a1-q1", "trap")).rejects.toThrow(/not found/i);
    } finally {
      await other.remove();
    }
  });
});
