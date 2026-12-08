import type { AttemptAnswers, TestQuestion } from "@exam-prep/shared";
import { getTestById, type TestRow } from "../../content/tests-repo";
import { awardXpOnce, testXpRef } from "../../progress/service";
import { XP, type XpKind } from "../../progress/xp";
import { bandForRawScore, cefrForBand, describeBand, type ReadingModule, type Skill } from "../../scoring";
import { gradeAttempt, type PartResult, type QuestionResult } from "../../scoring/grade-test";
import { advanceExam } from "../exam";
import { ConflictError, NotFoundError } from "../../errors";
import type { UserContext } from "../../user-context";
import { AttemptRow, SubmitResult, getAttempt, hasSeenAnswers, notFound } from "./attempt";

export async function submitAttempt(ctx: UserContext, id: string, answers: AttemptAnswers, elapsedSeconds: number): Promise<SubmitResult> {
  const attempt = await getAttempt(ctx, id);
  if (attempt.status !== "in_progress") throw new ConflictError("Attempt already submitted");
  const test = (await getTestById(attempt.test_ref!, attempt.content_version!)) as TestRow;
  const body = test.body;
  const skill = test.skill as Skill;

  const graded = gradeAttempt(body, answers, attempt.parts);
  const full = attempt.parts.length === 0 && graded.maxScore === 40;
  const pending = full ? await hasSeenAnswers(ctx, attempt.test_ref!, id) : false;
  const banded = full && !pending ? bandForRawScore(skill, (test.module as ReadingModule | null) ?? null, graded.rawScore) : null;

  const { data: updated, error } = await ctx.db
    .from("attempts")
    .update({
      status: "submitted",
      answers: answers as never,
      submitted_at: new Date().toISOString(),
      elapsed_seconds: elapsedSeconds,
      raw_score: graded.rawScore,
      max_score: graded.maxScore,
      band: banded?.band ?? null,
      band_is_floor: banded?.isFloor ?? false,
      band_pending: pending,
    })
    .eq("id", id)
    .eq("status", "in_progress")
    .select("id");
  if (error) throw error;
  if (!updated?.length) throw new ConflictError("Attempt already submitted");

  if (attempt.parent_id) await advanceExam(ctx, attempt.parent_id);

  let xp = 0;
  if (!pending) {
    const kind = `${skill}_${full ? "full" : "drill"}` as XpKind;
    // A retake of the same test (or the same parts of it) pays nothing.
    if (await awardXpOnce(ctx, kind, testXpRef(attempt.test_ref!, full ? [] : attempt.parts))) xp = XP[kind];
  }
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

export const SECRET_FIELDS = ["answers", "explanation", "evidenceSpan", "paraphrasePairs", "keywords"] as const;

/** The test as the browser gets it. Answers, explanations and evidence are removed unless `reveal` is true. */
export async function testForTaking(testId: string, version: number, reveal: boolean): Promise<TestRow> {
  const test = await getTestById(testId, version);
  if (!test) throw new NotFoundError(`Content not found: tests ${testId}`);
  if (reveal) return test;
  const body = structuredClone(test.body);
  for (const s of body.sections)
    for (const g of s.groups)
      for (const q of g.questions) for (const f of SECRET_FIELDS) delete (q as Partial<TestQuestion>)[f];
  return { ...test, body };
}

export type ResultDetail = {
  attempt: AttemptRow;
  test: TestRow;
  questions: QuestionResult[];
  parts: PartResult[];
};

/** Everything the result page needs: the attempt, the full test with answers, and the score of each question. */
export async function readResult(ctx: UserContext, id: string): Promise<ResultDetail> {
  const attempt = await getAttempt(ctx, id);
  if (attempt.status !== "submitted") throw notFound();
  const test = (await getTestById(attempt.test_ref!, attempt.content_version!))!;
  const graded = gradeAttempt(test.body, attempt.answers, attempt.parts);
  return { attempt, test, questions: graded.questions, parts: graded.parts };
}
