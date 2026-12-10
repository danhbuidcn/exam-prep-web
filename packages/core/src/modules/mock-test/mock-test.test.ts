import type { AttemptAnswers, TestBody } from "@exam-prep/shared";
import { describe, expect, it } from "vitest";
import { readErrorLog, setReason } from "./application/error-log";
import type { MockTestPorts } from "./application/mock-test-ports";
import { getExam, readExamResult, startExam } from "./application/run-exam";
import { discardAttempt, startAttempt, submitAttempt, testForTaking } from "./application/take-test";
import { readHistory, readTestProgress } from "./application/test-lists";
import type { AttemptRow } from "./domain/attempt";
import type { ExamParent } from "./domain/exam";
import type { TestRow } from "./domain/test-content";

const body: TestBody = {
  sections: [
    {
      partNumber: 1,
      title: "P1",
      questionFrom: 1,
      questionTo: 2,
      paragraphs: [],
      groups: [
        {
          id: "g1",
          sortOrder: 1,
          type: "sentence_completion",
          instructions: "ONE WORD",
          wordLimit: 1,
          questions: [
            { id: "q1", number: 1, prompt: "Opens at ___", answers: ["nine"], explanation: "Line 1" },
            { id: "q2", number: 2, prompt: "Has a ___", answers: ["garden"] },
          ],
        },
      ],
    },
  ],
};

const test = (id: string, skill: string): TestRow => ({
  id,
  version: 1,
  program: "ielts",
  skill,
  module: skill === "reading" ? "academic" : null,
  series: "Cam 1",
  test_no: 1,
  title: `${skill} 1`,
  kind: "full",
  topics: [],
  question_count: 2,
  asset_paths: [],
  body,
});

const tests = [test("lt", "listening"), test("rt", "reading")];

function memoryPorts() {
  const rows: (AttemptRow & Partial<ExamParent>)[] = [];
  const paid: string[] = [];
  const at = (id: string) => rows.find((row) => row.id === id);
  const insert = (row: Partial<AttemptRow & ExamParent>) => {
    const created = {
      id: `a${rows.length}`,
      test_ref: null,
      content_version: null,
      skill: null,
      parts: [],
      feedback_mode: null,
      status: "in_progress",
      answers: {},
      started_at: "",
      deadline_at: null,
      submitted_at: null,
      elapsed_seconds: null,
      raw_score: null,
      max_score: null,
      band: null,
      band_is_floor: false,
      band_pending: false,
      parent_id: null,
      mode: "practice",
      ...row,
    } as AttemptRow & ExamParent;
    rows.push(created);
    return created;
  };
  const ports: MockTestPorts = {
    userId: "u1",
    now: () => new Date("2026-12-10T00:00:00Z"),
    tests: {
      list: async () => tests,
      exists: async (id) => tests.some((candidate) => candidate.id === id),
      byId: async (id) => tests.find((candidate) => candidate.id === id) ?? null,
      latestVersion: async (id) => (tests.some((candidate) => candidate.id === id) ? 1 : null),
      titles: async (ids) =>
        new Map(tests.filter((candidate) => ids.includes(candidate.id)).map((candidate) => [candidate.id, candidate.title])),
      refs: async () => tests,
    },
    attempts: {
      findOpen: async (testId, mode) =>
        rows.find((row) => row.test_ref === testId && row.mode === mode && row.status === "in_progress") ?? null,
      create: async (_, attempt) => insert(attempt),
      find: async (id) => at(id) ?? null,
      saveOpenProgress: async (id, answers) => Boolean(at(id)?.status === "in_progress" && Object.assign(at(id)!, { answers })),
      discardOpen: async (id) => at(id)?.status === "in_progress" && Boolean(rows.splice(rows.indexOf(at(id)!), 1)),
      countSubmittedSince: async (testId, _, exceptId) =>
        rows.filter((row) => row.test_ref === testId && row.status === "submitted" && row.id !== exceptId).length,
      submitOpen: async (id, submitted) =>
        at(id)?.status === "in_progress" && Boolean(Object.assign(at(id)!, submitted, { status: "submitted" })),
      setAnswers: async (id, answers) => void Object.assign(at(id)!, { answers }),
      progressRows: async (ids) => rows.filter((row) => row.test_ref && ids.includes(row.test_ref)),
      history: async () => rows.filter((row) => row.status === "submitted"),
      submittedSince: async () => rows.filter((row) => row.status === "submitted" && row.test_ref),
    },
    exams: {
      findOpenParent: async () =>
        (rows.find((row) => row.mode === "exam" && !row.test_ref && row.status === "in_progress") as ExamParent) ?? null,
      createParent: async (_, sections, meta) =>
        insert({ mode: "exam", sections: [...sections], current_section: 0, notes: JSON.stringify(meta) }),
      children: async (parentId) => rows.filter((row) => row.parent_id === parentId),
      submittedExamRefs: async () => [],
      moveTo: async (id, section, finishedAt) =>
        void Object.assign(at(id)!, { current_section: section }, finishedAt ? { status: "submitted", submitted_at: finishedAt } : {}),
    },
    xp: { awardOnce: async (kind, ref) => (paid.includes(ref) ? 0 : (paid.push(ref), kind.endsWith("full") ? 40 : 15)) },
  };
  return { ports, rows };
}

const answers = (q1: string, q2: string): AttemptAnswers => ({ q1: { value: q1 }, q2: { value: q2 } });

describe("mock tests", () => {
  it("reuses an open attempt, grades a drill, pays XP once and lists it in history", async () => {
    const { ports } = memoryPorts();
    const first = await startAttempt(ports, { testId: "lt", mode: "drill", parts: [1] });
    expect((await startAttempt(ports, { testId: "lt", mode: "drill", parts: [1] })).id).toBe(first.id);
    const result = await submitAttempt(ports, first.id, answers("nine", "pool"), 60);
    expect([result.rawScore, result.maxScore, result.band, result.xp]).toEqual([1, 2, null, 15]);
    await expect(submitAttempt(ports, first.id, answers("nine", "garden"), 60)).rejects.toMatchObject({
      code: "attempt_already_submitted",
    });
    expect((await readHistory(ports)).map((item) => item.title)).toEqual(["listening 1"]);
    expect((await readTestProgress(ports, ["lt"])).lt).toMatchObject({ submittedCount: 1, practicedParts: [1] });
  });

  it("hides answers until reveal, refuses unknown tests and discards only open attempts", async () => {
    const { ports } = memoryPorts();
    expect((await testForTaking(ports.tests, "lt", 1, false)).body.sections[0].groups[0].questions[0]).not.toHaveProperty("answers");
    await expect(startAttempt(ports, { testId: "nope", mode: "practice" })).rejects.toMatchObject({ code: "content_not_found" });
    const attempt = await startAttempt(ports, { testId: "lt", mode: "practice" });
    await discardAttempt(ports, attempt.id);
    await expect(discardAttempt(ports, attempt.id)).rejects.toMatchObject({ code: "attempt_not_found" });
  });

  it("logs wrong answers and lets the learner set the reason", async () => {
    const { ports } = memoryPorts();
    const attempt = await startAttempt(ports, { testId: "rt", mode: "drill", parts: [1] });
    await submitAttempt(ports, attempt.id, answers("ten", "garden"), 30);
    const [item] = await readErrorLog(ports);
    expect([item.questionId, item.given, item.correct, item.auto]).toEqual(["q1", "ten", "nine", true]);
    await setReason(ports, attempt.id, "q1", "trap");
    expect((await readErrorLog(ports))[0]).toMatchObject({ reason: "trap", auto: false });
  });

  it("runs an exam section by section and finishes after the last one", async () => {
    const { ports } = memoryPorts();
    const parent = await startExam(ports, { series: "Cam 1", module: "academic" });
    const listening = (await getExam(ports, parent.id)).openChild!;
    await submitAttempt(ports, listening.id, answers("nine", "garden"), 100);
    expect((await getExam(ports, parent.id)).section).toBe("reading");
    await expect(startExam(ports, { series: "Cam 9", module: "academic" })).rejects.toMatchObject({ code: "exam_section_test_missing" });
  });

  it("reports the exam result from submitted sections", async () => {
    const { ports, rows } = memoryPorts();
    const parent = await startExam(ports, { series: "Cam 1", module: "academic" });
    const listening = rows.find((row) => row.parent_id === parent.id)!;
    await submitAttempt(ports, listening.id, answers("nine", "garden"), 100);
    const result = await readExamResult(ports, parent.id);
    expect([result.sections.map((section) => section.skill), result.finished]).toEqual([["listening"], false]);
  });
});
