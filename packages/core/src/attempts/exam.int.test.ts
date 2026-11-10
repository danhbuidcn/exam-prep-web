// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AttemptAnswers } from "@exam-prep/shared";
import { hasContentDb } from "../content/client";
import { getTestById } from "../content/tests-repo";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";
import { getExam, listExamSeries, readExamResult, startExam, startExamSection } from "./exam";
import { submitAttempt, testForTaking } from "./service";

describe.skipIf(!hasSupabase || !hasContentDb)("exam mode", () => {
  let u: TestUser;
  const ctx = () => ({ db: u.client, userId: u.id });
  beforeAll(async () => {
    u = await createTestUser();
  });
  afterAll(async () => {
    await u?.remove();
  });

  async function answersFor(testId: string, version: number, wrong = 0): Promise<AttemptAnswers> {
    const body = (await getTestById(testId, version))!.body;
    const out: AttemptAnswers = {};
    let n = 0;
    for (const s of body.sections) for (const g of s.groups) for (const q of g.questions) {
      out[q.id] = n++ < wrong ? { value: "zzz" } : { value: (q.selectCount ?? 1) > 1 ? q.answers : q.answers[0] };
    }
    return out;
  }

  it("lists the series and flags a missing skill", async () => {
    // Other tests add temporary rows to the Content project, so look only at our series.
    const list = (await listExamSeries(ctx(), "academic")).filter((s) => s.series === "Bộ mẫu A");
    expect(list).toEqual([{ series: "Bộ mẫu A", takenCount: 0, missing: [] }]);
  });

  it("runs Listening then Reading, each with its own clock, and closes the exam", async () => {
    const parent = await startExam(ctx(), { series: "Bộ mẫu A", module: "academic" });
    expect(await startExam(ctx(), { series: "Bộ mẫu A", module: "academic" })).toMatchObject({ id: parent.id });

    let state = await getExam(ctx(), parent.id);
    expect(state).toMatchObject({ section: "listening", sectionNumber: 1, sectionCount: 2, finished: false });
    expect(state.openChild).toMatchObject({ mode: "exam", skill: "listening", parent_id: parent.id });
    const child1 = state.openChild!;
    // Exam mode never sends answers to the browser.
    const hidden = await testForTaking(child1.test_ref!, child1.content_version!, false);
    expect((hidden.body.sections[0].groups[0].questions[0] as unknown as Record<string, unknown>).answers).toBeUndefined();

    await submitAttempt(ctx(), child1.id, await answersFor(child1.test_ref!, child1.content_version!), 100);
    state = await getExam(ctx(), parent.id);
    expect(state).toMatchObject({ section: "reading", sectionNumber: 2, finished: false, openChild: null });

    const child2 = await startExamSection(ctx(), parent.id);
    expect(child2).toMatchObject({ skill: "reading", mode: "exam" });
    expect((new Date(child2.deadline_at!).getTime() - new Date(child2.started_at).getTime()) / 60000).toBe(60);
    await submitAttempt(ctx(), child2.id, await answersFor(child2.test_ref!, child2.content_version!, 10), 100);

    const result = await readExamResult(ctx(), parent.id);
    expect(result.finished).toBe(true);
    expect(result.overall).toBeNull();
    expect(result.sections.map((s) => [s.skill, s.band])).toEqual([["listening", 9], ["reading", 7]]);
    expect(result.lowest).toBe("reading");
  });

  it("the next exam uses the next test number", async () => {
    const parent = await startExam(ctx(), { series: "Bộ mẫu A", module: "academic" });
    const state = await getExam(ctx(), parent.id);
    expect(state.openChild!.test_ref).toBe("fb654b82-6cfd-4a1e-952f-8161aa1852e2");
    expect((await listExamSeries(ctx(), "academic")).find((s) => s.series === "Bộ mẫu A")!.takenCount).toBe(1);
  });

  it("rejects a series without a test for the skill", async () => {
    await expect(startExam(ctx(), { series: "Nope", module: "academic" })).rejects.toThrow(/Missing/);
  });
});
