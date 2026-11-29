// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hasContentDb } from "../content/client";
import { admin, createTestUser, hasSupabase, type TestUser } from "../test/users";
import type { UserContext } from "../user-context";
import { checkRewrite, listFeedback, listWsMistakes, revealRewrite, rewriteCards } from "./feedback-service";
import { fixtureTranscriber, setTranscriber } from "./speech";
import { finishSpeaking, listSpeaking, refreshSpeaking, saveAnswer, skipAnswer, speakingForTaking, speakingResult, spinImpromptu, startImpromptu, startSpeaking } from "./speaking-service";
import { listWriting, refreshWriting, saveWritingDraft, startWriting, submitWriting, writingForTaking, writingResult } from "./writing-service";

const ready = hasSupabase && hasContentDb;

const ESSAY = [
  "Nowadays, many people believe that the government should pay for university education.",
  "I partly agree with this view, because free education help poor students but it also have some problems.",
  "Firstly, a lot of talented students from low-income families can not afford the tuition fees.",
  "If university is free, they will have chance to study and get good job in the future.",
  "However, the government have to spend a huge amount of money for this.",
  "As a result, there might be less money for hospitals and roads, which is also important.",
  "In my opinion, students should pay a small part of the fee, so they will study more seriously.",
  "In conclusion, free university is good idea but it must have a limit.",
].join(" ");
const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

async function xpOf(userId: string, kind: string) {
  const { data } = await admin().from("xp_events").select("amount").eq("user_id", userId).eq("kind", kind);
  return (data ?? []).reduce((a, r) => a + r.amount, 0);
}

describe.skipIf(!ready)("S4 services (local Supabase)", () => {
  let a: TestUser;
  let b: TestUser;
  let ca: UserContext;
  let cb: UserContext;

  beforeAll(async () => {
    process.env.AI_PROVIDER = "fake";
    setTranscriber(fixtureTranscriber);
    // Cached answers from an older demo grader would hide changes (local DB only).
    await admin().from("ai_cache").delete().in("kind", ["grade_writing", "grade_speaking", "rewrite_check"]);
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    ca = { db: a.client, userId: a.id } as UserContext;
    cb = { db: b.client, userId: b.id } as UserContext;
  });
  afterAll(async () => {
    setTranscriber(undefined);
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("letter type only in General; whole test → 2 tasks; draft keeps text; short Task 2 gets no job; grading writes feedback, +20 XP once", async () => {
    const academic = await listWriting(ca, "academic");
    const general = await listWriting(ca, "general");
    expect(academic.tests.some((t) => t.task1.type === "letter")).toBe(false);
    expect(general.tests.every((t) => t.task1.type === "letter")).toBe(true);
    const test = academic.tests.find((t) => t.name === "Writing Test 1")!;

    const { attemptId } = await startWriting(ca, { testId: test.id, tasks: [1, 2] });
    expect((await startWriting(ca, { testId: test.id, tasks: [1, 2] })).attemptId).toBe(attemptId);
    await saveWritingDraft(ca, attemptId, { task: 2, text: "Draft text here.", elapsedSeconds: 61 });
    const taking = await writingForTaking(ca, attemptId);
    expect(taking.tasks.map((t) => t.task)).toEqual([1, 2]);
    expect(taking.tasks[1].text).toBe("Draft text here.");
    expect(taking.attempt.elapsedSeconds).toBe(61);
    await expect(writingForTaking(cb, attemptId)).rejects.toThrow();

    const res = await submitWriting(ca, attemptId, { texts: { 1: words(80), 2: words(124) }, elapsedSeconds: 100 });
    expect(res.tasks).toEqual([{ task: 1, status: "grading", wordCount: 80 }, { task: 2, status: "too_short", wordCount: 124 }]);
    expect(res.xp).toBe(20);
    const { data: subs } = await admin().from("writing_submissions").select("task, ai_job_id").eq("attempt_id", attemptId).order("task");
    expect(subs![0].ai_job_id).not.toBeNull();
    expect(subs![1].ai_job_id).toBeNull();
    await expect(submitWriting(ca, attemptId, { texts: {}, elapsedSeconds: 1 })).rejects.toThrow();
    expect(await xpOf(a.id, "writing_submit")).toBe(20);

    // A retake of the same test pays no XP a second time.
    const retake = await startWriting(ca, { testId: test.id, tasks: [1, 2] });
    expect(retake.attemptId).not.toBe(attemptId);
    expect((await submitWriting(ca, retake.attemptId, { texts: { 1: words(10), 2: words(10) }, elapsedSeconds: 10 })).xp).toBe(0);
    expect(await xpOf(a.id, "writing_submit")).toBe(20);
  });

  it("Task 2 with 130 words gets a job; result: own overall band, word count, quotes in text; mistakes count once per piece", async () => {
    const test = (await listWriting(ca, "academic")).tests.find((t) => t.name === "Writing Test 1")!;
    const { attemptId } = await startWriting(ca, { testId: test.id, tasks: [2] });
    const text = `${ESSAY} ${words(130 - ESSAY.split(/\s+/).length)}`;
    const res = await submitWriting(ca, attemptId, { texts: { 2: text }, elapsedSeconds: 900 });
    expect(res.tasks[0].status).toBe("grading");
    const result = await refreshWriting(ca, attemptId);
    const t2 = result.tasks[0];
    expect(t2.state).toBe("done");
    const fb = t2.feedback!;
    const b4 = fb.result.bands;
    // The demo grader says overall 9; the server recomputes from the 4 criteria.
    expect(fb.overall).not.toBe(9);
    expect(fb.overall).toBe(Math.floor(((b4.task + b4.coherence + b4.lexical + b4.grammar) / 4) * 2 + 0.5) / 2);
    expect(fb.result.word_count).toBe(130);
    expect(fb.result.issues.every((i) => text.toLowerCase().includes(i.quote.toLowerCase()))).toBe(true);
    expect(fb.result.issues.find((i) => i.type === "Article")?.grammarTopic).toBe("articles");
    expect(result.testBand).toBeNull();

    const mistakes = await listWsMistakes(ca);
    const sva = mistakes.items.find((m) => m.type === "Subject–verb agreement")!;
    // 3 subject–verb issues in one essay → +1.
    expect(sva.count).toBe(1);
    expect((await listWsMistakes(cb)).items).toHaveLength(0);
    // Search, filter and paging come from the shared list; the summary counts stay overall.
    expect((await listWsMistakes(ca, { q: "zzzz" })).items).toHaveLength(0);
    expect((await listWsMistakes(ca, { q: "subject" })).items.map((m) => m.type)).toContain("Subject–verb agreement");
    expect((await listWsMistakes(ca, { q: "zzzz" })).types).toBe(mistakes.types);
    expect((await listWsMistakes(ca, { size: "2" })).items).toHaveLength(Math.min(2, mistakes.types));
    await expect(writingResult(cb, attemptId)).rejects.toThrow();

    // Second graded essay with the same type → 2.
    const again = await startWriting(ca, { testId: test.id, tasks: [2] });
    await submitWriting(ca, again.attemptId, { texts: { 2: `${text} Extra.` }, elapsedSeconds: 900 });
    await refreshWriting(ca, again.attemptId);
    expect((await listWsMistakes(ca)).items.find((m) => m.type === "Subject–verb agreement")!.count).toBe(2);

    // Rewrite card: fix all → +10 once; reveal on another card → no XP.
    const { cards, canCheck } = await rewriteCards(ca, fb.id);
    expect(canCheck).toBe(true);
    const sentence = cards.filter((c) => c.kind === "sentence");
    expect(sentence.length).toBeGreaterThan(0);
    expect(sentence.some((c) => c.kind === "sentence" && c.start)).toBe(true);
    const card = sentence[0] as Extract<(typeof cards)[number], { kind: "sentence" }>;
    const partial = await checkRewrite(ca, fb.id, card.key, { text: card.original, mode: "typed" });
    expect(partial.status === "done" && partial.fixedCount).toBe(0);
    const fixed = await checkRewrite(ca, fb.id, card.key, { text: card.upgraded, mode: "typed" });
    expect(fixed.status === "done" && fixed.fixedCount === fixed.total && fixed.xp).toBe(10);
    const twice = await checkRewrite(ca, fb.id, card.key, { text: card.upgraded, mode: "spoken" });
    expect(twice.status === "done" && twice.xp).toBe(0);
    if (sentence[1]) {
      const other = sentence[1] as typeof card;
      await revealRewrite(ca, fb.id, other.key);
      const late = await checkRewrite(ca, fb.id, other.key, { text: other.upgraded, mode: "typed" });
      expect(late.status === "done" && late.xp).toBe(0);
    }
    expect(await xpOf(a.id, "rewrite_fixed")).toBe(10);

    const list = await listFeedback(ca, { skill: "writing" });
    expect(list.items.filter((i) => i.status === "graded").length).toBe(2);
    expect((await listFeedback(cb, {})).items).toHaveLength(0);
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
    expect((await saveAnswer(ca, attemptId, { index: 1, durationMs: 3000, silent: true, audio: null, mimeType: "audio/webm" })).status).toBe("silent");
    await skipAnswer(ca, attemptId, 2);
    await expect(saveAnswer(cb, attemptId, { index: 3, durationMs: 1000, silent: true, audio: null, mimeType: "audio/webm" })).rejects.toThrow();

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

    // A retake of the same test and parts pays no XP a second time.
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
      const saved = await saveAnswer(ca, attemptId, { index: 0, durationMs: 40000, silent: false, audio: new Uint8Array([1, 2, 3]), mimeType: "audio/webm" });
      expect(saved.status).toBe("waiting_whisper");
      await finishSpeaking(ca, attemptId);
      expect((await refreshSpeaking(ca, attemptId)).state).toBe("waiting_whisper");
      // Speech to text comes back → the waiting answer is transcribed and graded.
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

  it("a piece answered from the AI cache is still shown as grading until the next refresh stores its feedback", async () => {
    const test = (await listWriting(cb, "academic")).tests.find((t) => t.name === "Writing Test 1")!;
    const text = `${ESSAY} ${words(130 - ESSAY.split(/\s+/).length)}`;
    // Same text as the earlier test → the grade is cached, so the job is already "done" when it is queued.
    const { attemptId } = await startWriting(cb, { testId: test.id, tasks: [2] });
    await submitWriting(cb, attemptId, { texts: { 2: text }, elapsedSeconds: 900 });
    const before = await writingResult(cb, attemptId);
    expect(before.tasks[0].state).toBe("grading");
    const after = await refreshWriting(cb, attemptId);
    expect(after.tasks[0].state).toBe("done");
  });
});
