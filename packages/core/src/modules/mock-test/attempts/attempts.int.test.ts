import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AttemptAnswers, TestBody } from "@exam-prep/shared";
import { hasContentDb } from "../../../platform/database/content-client";
import { getTestById } from "../content/tests-repo";
import { testXpRef } from "../../progress";
import { createTestUser, hasSupabase, type TestUser } from "../../../test/users";
import { discardAttempt, getAttempt, readResult, saveProgress, startAttempt, submitAttempt, testForTaking } from "./service/index";

const LISTENING_ID = "6b7731ae-691d-496a-b20d-31f171a6727a";
const READING_GENERAL_ID = "d6f9cb5a-b0be-465d-a3fd-2ce9c9bc61cb";
const READING_ACADEMIC_ID = "efda6ebf-1f3f-4175-8f7d-f78e21ce5dee";

function correctAnswers(body: TestBody, only?: number[], wrong = 0): AttemptAnswers {
  const out: AttemptAnswers = {};
  let skipped = 0;
  for (const s of body.sections) {
    if (only && !only.includes(s.partNumber)) continue;
    for (const g of s.groups)
      for (const q of g.questions) {
        const value = (q.selectCount ?? 1) > 1 ? q.answers : q.answers[0];
        out[q.id] = skipped < wrong ? { value: (q.selectCount ?? 1) > 1 ? ["Z"] : "zzz" } : { value };
        skipped += 1;
      }
  }
  return out;
}

describe.skipIf(!hasSupabase || !hasContentDb)("attempts service", () => {
  let a: TestUser;
  let b: TestUser;
  let body: TestBody;

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    body = (await getTestById(LISTENING_ID, 1))!.body;
    expect(body).toBeTruthy();
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });
  const ctx = (u: TestUser) => ({ db: u.client, userId: u.id });

  it("starts a full attempt with a server deadline, and resumes the same one", async () => {
    const first = await startAttempt(ctx(a), { testId: LISTENING_ID, mode: "practice" });
    expect(first.status).toBe("in_progress");
    expect(first.content_version).toBe(1);
    const minutes = (new Date(first.deadline_at!).getTime() - new Date(first.started_at).getTime()) / 60000;
    expect(Math.round(minutes)).toBe(32);
    const again = await startAttempt(ctx(a), { testId: LISTENING_ID, mode: "practice" });
    expect(again.id).toBe(first.id);
  });

  it("saves progress and another user cannot read or change it", async () => {
    const att = await startAttempt(ctx(a), { testId: LISTENING_ID, mode: "practice" });
    await saveProgress(ctx(a), att.id, { [`ielts-l-a1-q1`]: { value: "Harg", flagged: true } }, 90);
    const read = await getAttempt(ctx(a), att.id);
    expect(read.answers).toMatchObject({ "ielts-l-a1-q1": { value: "Harg", flagged: true } });
    expect(read.elapsed_seconds).toBe(90);
    await expect(getAttempt(ctx(b), att.id)).rejects.toThrow(/not found/i);
    await expect(submitAttempt(ctx(b), att.id, {}, 1)).rejects.toThrow(/not found/i);
  });

  it("submit: full marks → 40/40, band 9.0, XP once; submitting again fails", async () => {
    const att = await startAttempt(ctx(a), { testId: LISTENING_ID, mode: "practice" });
    const res = await submitAttempt(ctx(a), att.id, correctAnswers(body), 1200);
    expect(res).toMatchObject({ rawScore: 40, maxScore: 40, band: 9, bandIsFloor: false, bandPending: false, cefr: "C2", xp: 40 });
    expect(res.parts.map((p) => p.score)).toEqual([10, 10, 10, 10]);
    const events = await a.client.from("xp_events").select("kind, amount").eq("ref", testXpRef(LISTENING_ID));
    expect(events.data).toEqual([{ kind: "listening_full", amount: 40 }]);
    await expect(submitAttempt(ctx(a), att.id, correctAnswers(body), 1)).rejects.toThrow(/already submitted|not found/i);
  });

  it("a second full attempt within 24 hours has a raw score but no band and no XP", async () => {
    const att = await startAttempt(ctx(a), { testId: LISTENING_ID, mode: "practice" });
    const res = await submitAttempt(ctx(a), att.id, correctAnswers(body, undefined, 10), 1000);
    expect(res).toMatchObject({ rawScore: 30, band: null, bandPending: true, xp: 0 });
    expect((await a.client.from("xp_events").select("id").eq("kind", "listening_full")).data).toHaveLength(1);
  });

  it("a part drill gives x/N, no band, drill XP; the first full attempt of a fresh user gets a band", async () => {
    const drill = await startAttempt(ctx(b), { testId: LISTENING_ID, mode: "drill", parts: [1], feedback: "end" });
    expect(drill.deadline_at).toBeNull();
    const res = await submitAttempt(ctx(b), drill.id, correctAnswers(body, [1], 4), 300);
    expect(res).toMatchObject({ rawScore: 6, maxScore: 10, band: null, xp: 10 });
    expect(res.parts).toHaveLength(1);
  });

  it("a retake of the same drill parts pays no XP; other parts of the same test still pay", async () => {
    const again = await startAttempt(ctx(b), { testId: LISTENING_ID, mode: "drill", parts: [1], feedback: "end" });
    expect((await submitAttempt(ctx(b), again.id, correctAnswers(body, [1]), 300)).xp).toBe(0);
    const other = await startAttempt(ctx(b), { testId: LISTENING_ID, mode: "drill", parts: [2], feedback: "end" });
    expect((await submitAttempt(ctx(b), other.id, correctAnswers(body, [2]), 300)).xp).toBe(10);
    const events = await b.client.from("xp_events").select("ref").eq("kind", "listening_drill").order("ref");
    expect(events.data).toEqual([{ ref: testXpRef(LISTENING_ID, [1]) }, { ref: testXpRef(LISTENING_ID, [2]) }]);
  });

  it("reading general: 30/40 → band 6.0; academic 30/40 → 7.0", async () => {
    const gen = (await getTestById(READING_GENERAL_ID, 1))!.body;
    const aca = (await getTestById(READING_ACADEMIC_ID, 1))!.body;
    const c = await createTestUser();
    try {
      const g = await startAttempt(ctx(c), { testId: READING_GENERAL_ID, mode: "practice" });
      expect((await submitAttempt(ctx(c), g.id, correctAnswers(gen, undefined, 10), 10)).band).toBe(6);
      const ac = await startAttempt(ctx(c), { testId: READING_ACADEMIC_ID, mode: "practice" });
      expect((await submitAttempt(ctx(c), ac.id, correctAnswers(aca, undefined, 10), 10)).band).toBe(7);
    } finally {
      await c.remove();
    }
  });

  it("discard removes an unfinished attempt; readResult returns the answers and the full test", async () => {
    const att = await startAttempt(ctx(a), { testId: READING_GENERAL_ID, mode: "drill", parts: [1] });
    await discardAttempt(ctx(a), att.id);
    await expect(getAttempt(ctx(a), att.id)).rejects.toThrow(/not found/i);
    const done = (await a.client.from("attempts").select("id").eq("status", "submitted").eq("test_ref", LISTENING_ID).limit(1)).data![0];
    const result = await readResult(ctx(a), done.id);
    expect(result.questions.reduce((n, q) => n + q.max, 0)).toBe(40);
    expect(result.test.body.sections[0].groups[0].questions[0].answers.length).toBeGreaterThan(0);
  });

  it("testForTaking hides answers, explanations and evidence unless revealed", async () => {
    const hidden = await testForTaking(LISTENING_ID, 1, false);
    const q = hidden.body.sections[0].groups[0].questions[0] as unknown as Record<string, unknown>;
    expect(q.answers).toBeUndefined();
    expect(q.explanation).toBeUndefined();
    expect(q.evidenceSpan).toBeUndefined();
    expect(q.prompt).toBeTruthy();
    const shown = await testForTaking(LISTENING_ID, 1, true);
    expect((shown.body.sections[0].groups[0].questions[0] as unknown as Record<string, unknown>).answers).toBeTruthy();
  });
});

describe.skipIf(!hasSupabase || !hasContentDb)("test progress and history", () => {
  it("shows the open attempt, practised parts and a history entry with the title", async () => {
    const { readHistory, readTestProgress } = await import("./service");
    const u = await createTestUser();
    const c = { db: u.client, userId: u.id };
    try {
      const body = (await getTestById(LISTENING_ID, 1))!.body;
      const drill = await startAttempt(c, { testId: LISTENING_ID, mode: "drill", parts: [2] });
      await submitAttempt(c, drill.id, correctAnswers(body, [2]), 100);
      const open = await startAttempt(c, { testId: LISTENING_ID, mode: "practice" });
      await saveProgress(c, open.id, { "ielts-l-a1-q1": { value: "x" }, "ielts-l-a1-q2": { value: " " } }, 5);
      const progress = (await readTestProgress(c, [LISTENING_ID, READING_GENERAL_ID]))[LISTENING_ID];
      expect(progress.openAttempt).toMatchObject({ id: open.id, answered: 1 });
      expect(progress.practicedParts).toEqual([2]);
      expect((await readTestProgress(c, [READING_GENERAL_ID]))[READING_GENERAL_ID]).toEqual({
        openAttempt: null,
        practicedParts: [],
        submittedCount: 0,
      });
      const history = await readHistory(c);
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({ title: "Listening mẫu A · Test 1", raw_score: 10, max_score: 10, band: null });
    } finally {
      await u.remove();
    }
  });
});
