import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { hasContentDb } from "../../platform/database/content-client";
import { admin, createTestUser, hasSupabase, type TestUser } from "../../test/users";
import type { UserContext } from "../../platform/user-context";
import { checkRewrite, listFeedback, listWsMistakes, revealRewrite, rewriteCards } from "./index";
import { fixtureTranscriber, setTranscriber } from "./infrastructure/speech";
import { listWriting, refreshWriting, saveWritingDraft, startWriting, submitWriting, writingForTaking, writingResult } from "./index";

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

describe.skipIf(!ready)("writing services (local Supabase)", () => {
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
    expect(res.tasks).toEqual([
      { task: 1, status: "grading", wordCount: 80 },
      { task: 2, status: "too_short", wordCount: 124 },
    ]);
    expect(res.xp).toBe(20);
    const { data: subs } = await admin().from("writing_submissions").select("task, ai_job_id").eq("attempt_id", attemptId).order("task");
    expect(subs![0].ai_job_id).not.toBeNull();
    expect(subs![1].ai_job_id).toBeNull();
    await expect(submitWriting(ca, attemptId, { texts: {}, elapsedSeconds: 1 })).rejects.toThrow();
    expect(await xpOf(a.id, "writing_submit")).toBe(20);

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
    expect(fb.overall).not.toBe(9);
    expect(fb.overall).toBe(Math.floor(((b4.task + b4.coherence + b4.lexical + b4.grammar) / 4) * 2 + 0.5) / 2);
    expect(fb.result.word_count).toBe(130);
    expect(fb.result.issues.every((i) => text.toLowerCase().includes(i.quote.toLowerCase()))).toBe(true);
    expect(fb.result.issues.find((i) => i.type === "Article")?.grammarTopic).toBe("articles");
    expect(result.testBand).toBeNull();

    const mistakes = await listWsMistakes(ca);
    const sva = mistakes.items.find((m) => m.type === "Subject–verb agreement")!;
    expect(sva.count).toBe(1);
    expect((await listWsMistakes(cb)).items).toHaveLength(0);
    expect((await listWsMistakes(ca, { q: "zzzz" })).items).toHaveLength(0);
    expect((await listWsMistakes(ca, { q: "subject" })).items.map((m) => m.type)).toContain("Subject–verb agreement");
    expect((await listWsMistakes(ca, { q: "zzzz" })).types).toBe(mistakes.types);
    expect((await listWsMistakes(ca, { size: "2" })).items).toHaveLength(Math.min(2, mistakes.types));
    await expect(writingResult(cb, attemptId)).rejects.toThrow();

    const again = await startWriting(ca, { testId: test.id, tasks: [2] });
    await submitWriting(ca, again.attemptId, { texts: { 2: `${text} Extra.` }, elapsedSeconds: 900 });
    await refreshWriting(ca, again.attemptId);
    expect((await listWsMistakes(ca)).items.find((m) => m.type === "Subject–verb agreement")!.count).toBe(2);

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

  it("a piece answered from the AI cache is still shown as grading until the next refresh stores its feedback", async () => {
    const test = (await listWriting(cb, "academic")).tests.find((t) => t.name === "Writing Test 1")!;
    const text = `${ESSAY} ${words(130 - ESSAY.split(/\s+/).length)}`;
    const { attemptId } = await startWriting(cb, { testId: test.id, tasks: [2] });
    await submitWriting(cb, attemptId, { texts: { 2: text }, elapsedSeconds: 900 });
    const before = await writingResult(cb, attemptId);
    expect(before.tasks[0].state).toBe("grading");
    const after = await refreshWriting(cb, attemptId);
    expect(after.tasks[0].state).toBe("done");
  });
});
