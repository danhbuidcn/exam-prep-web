import { AppError, type AttemptAnswers } from "@exam-prep/shared";
import { testXpRef } from "../../progress";
import {
  FULL_TEST_QUESTIONS,
  LIMIT_MINUTES,
  PEEK_WINDOW_MS,
  deadlineFrom,
  type AttemptMode,
  type AttemptRow,
  type ResultDetail,
  type SubmitResult,
} from "../domain/attempt";
import { bandForRawScore, cefrForBand, describeBand, type ReadingModule, type Skill } from "../domain/scoring/bands";
import type { TestCatalog } from "../domain/mock-test-repository";
import { gradeAttempt } from "../domain/scoring/grade-test";
import { withoutSecrets, type TestRow } from "../domain/test-content";
import { advanceExam } from "./run-exam";
import { attemptNotFound, attemptOrThrow, latestVersionOrThrow, testOrThrow, type MockTestPorts } from "./mock-test-ports";

export type StartAttemptInput = { testId: string; mode: AttemptMode; parts?: number[]; feedback?: "instant" | "end" };

export async function startAttempt(ports: MockTestPorts, input: StartAttemptInput): Promise<AttemptRow> {
  if (!(await ports.tests.exists(input.testId))) throw new AppError("content_not_found", { table: "tests", id: input.testId });
  const open = await ports.attempts.findOpen(input.testId, input.mode);
  if (open) return open;
  const version = await latestVersionOrThrow(ports, input.testId);
  const test = await testOrThrow(ports.tests, input.testId, version);
  const parts = input.mode === "drill" ? (input.parts ?? []) : [];
  const now = ports.now();
  return ports.attempts.create(ports.userId, {
    program: test.program,
    test_ref: input.testId,
    content_version: version,
    mode: input.mode,
    skill: test.skill,
    parts,
    feedback_mode: input.feedback ?? null,
    started_at: now.toISOString(),
    deadline_at: parts.length === 0 ? deadlineFrom(now, LIMIT_MINUTES[test.skill as Skill]) : null,
  });
}

export const getAttempt = (ports: MockTestPorts, id: string) => attemptOrThrow(ports, id);

export async function saveProgress(ports: MockTestPorts, id: string, answers: AttemptAnswers, elapsedSeconds: number): Promise<void> {
  if (!(await ports.attempts.saveOpenProgress(id, answers, elapsedSeconds))) throw attemptNotFound();
}

export async function discardAttempt(ports: MockTestPorts, id: string): Promise<void> {
  if (!(await ports.attempts.discardOpen(id))) throw attemptNotFound();
}

async function seenAnswersRecently(ports: MockTestPorts, testId: string, exceptId: string) {
  const since = new Date(ports.now().getTime() - PEEK_WINDOW_MS);
  return (await ports.attempts.countSubmittedSince(testId, since, exceptId)) > 0;
}

export async function submitAttempt(
  ports: MockTestPorts,
  id: string,
  answers: AttemptAnswers,
  elapsedSeconds: number,
): Promise<SubmitResult> {
  const attempt = await attemptOrThrow(ports, id);
  if (attempt.status !== "in_progress") throw new AppError("attempt_already_submitted");
  const test = await testOrThrow(ports.tests, attempt.test_ref!, attempt.content_version!);
  const skill = test.skill as Skill;
  const graded = gradeAttempt(test.body, answers, attempt.parts);
  const full = attempt.parts.length === 0 && graded.maxScore === FULL_TEST_QUESTIONS;
  const pending = full ? await seenAnswersRecently(ports, attempt.test_ref!, id) : false;
  const banded = full && !pending ? bandForRawScore(skill, (test.module as ReadingModule | null) ?? null, graded.rawScore) : null;
  const saved = await ports.attempts.submitOpen(id, {
    answers,
    submitted_at: ports.now().toISOString(),
    elapsed_seconds: elapsedSeconds,
    raw_score: graded.rawScore,
    max_score: graded.maxScore,
    band: banded?.band ?? null,
    band_is_floor: banded?.isFloor ?? false,
    band_pending: pending,
  });
  if (!saved) throw new AppError("attempt_already_submitted");
  if (attempt.parent_id) await advanceExam(ports, attempt.parent_id);
  const xp = pending
    ? 0
    : await ports.xp.awardOnce(`${skill}_${full ? "full" : "drill"}`, testXpRef(attempt.test_ref!, full ? [] : attempt.parts));
  return {
    attemptId: id,
    rawScore: graded.rawScore,
    maxScore: graded.maxScore,
    parts: graded.parts,
    band: banded?.band ?? null,
    bandIsFloor: banded?.isFloor ?? false,
    bandPending: pending,
    cefr: banded ? cefrForBand(banded.band) : null,
    description: banded ? describeBand(banded.band) : null,
    xp,
  };
}

export async function testForTaking(tests: TestCatalog, testId: string, version: number, reveal: boolean): Promise<TestRow> {
  const test = await testOrThrow(tests, testId, version);
  return reveal ? test : withoutSecrets(test);
}

export async function readResult(ports: MockTestPorts, id: string): Promise<ResultDetail> {
  const attempt = await attemptOrThrow(ports, id);
  if (attempt.status !== "submitted") throw attemptNotFound();
  const test = await testOrThrow(ports.tests, attempt.test_ref!, attempt.content_version!);
  const graded = gradeAttempt(test.body, attempt.answers, attempt.parts);
  return { attempt, test, questions: graded.questions, parts: graded.parts };
}
