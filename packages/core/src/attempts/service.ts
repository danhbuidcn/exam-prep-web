import type { AttemptAnswers, TestQuestion } from "@exam-prep/shared";
import { getTestById, type TestRow } from "../content/tests-repo";
import { contentDb } from "../content/client";
import { ensureContentExists } from "../content/ensure-exists";
import { awardXpOnce, testXpRef } from "../progress/service";
import { XP, type XpKind } from "../progress/xp";
import { bandForRawScore, cefrForBand, describeBand, type BandWord, type Cefr, type ReadingModule, type Skill } from "../scoring";
import { gradeAttempt, type PartResult, type QuestionResult } from "../scoring/grade-test";
import { advanceExam } from "./exam";
import { ConflictError, NotFoundError } from "../errors";
import type { UserContext } from "../user-context";

export type AttemptMode = "practice" | "drill" | "exam";

export type AttemptRow = {
  id: string;
  test_ref: string | null;
  content_version: number | null;
  mode: string;
  skill: string | null;
  parts: number[];
  feedback_mode: string | null;
  status: string;
  answers: AttemptAnswers;
  started_at: string;
  deadline_at: string | null;
  submitted_at: string | null;
  elapsed_seconds: number | null;
  raw_score: number | null;
  max_score: number | null;
  band: number | null;
  band_is_floor: boolean;
  band_pending: boolean;
  parent_id: string | null;
};

export type SubmitResult = {
  attemptId: string;
  rawScore: number;
  maxScore: number;
  parts: PartResult[];
  band: number | null;
  bandIsFloor: boolean;
  bandPending: boolean;
  cefr: Cefr | null;
  description: BandWord | null;
  xp: number;
};

/** Full-test time limit in minutes: Listening 30 + 2 to check answers, Reading 60. */
const LIMIT_MINUTES: Record<Skill, number> = { listening: 32, reading: 60 };
const PEEK_WINDOW_MS = 24 * 60 * 60 * 1000;

const notFound = () => new NotFoundError("Attempt not found");

/** Newest non-archived version of a test. */
async function latestVersion(testId: string): Promise<number> {
  const { data, error } = await contentDb()
    .from("tests")
    .select("version")
    .eq("id", testId)
    .is("archived_at", null)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new NotFoundError(`Content not found: tests ${testId}`);
  return data.version as number;
}

/** Starts an attempt, or returns the unfinished one for the same test and mode. */
export async function startAttempt(
  { db, userId }: UserContext,
  input: { testId: string; mode: AttemptMode; parts?: number[]; feedback?: "instant" | "end" },
): Promise<AttemptRow> {
  await ensureContentExists("tests", input.testId);
  const open = await db
    .from("attempts")
    .select("*")
    .eq("test_ref", input.testId)
    .eq("mode", input.mode)
    .eq("status", "in_progress")
    .maybeSingle();
  if (open.error) throw open.error;
  if (open.data) return open.data as unknown as AttemptRow;

  const version = await latestVersion(input.testId);
  const test = (await getTestById(input.testId, version))!;
  const parts = input.mode === "drill" ? (input.parts ?? []) : [];
  const now = new Date();
  const deadline = parts.length === 0 ? new Date(now.getTime() + LIMIT_MINUTES[test.skill as Skill] * 60000).toISOString() : null;
  const { data, error } = await db
    .from("attempts")
    .insert({
      user_id: userId,
      program: test.program,
      test_ref: input.testId,
      content_version: version,
      mode: input.mode,
      skill: test.skill,
      parts,
      feedback_mode: input.feedback ?? null,
      started_at: now.toISOString(),
      deadline_at: deadline,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as unknown as AttemptRow;
}

export async function getAttempt({ db }: UserContext, id: string): Promise<AttemptRow> {
  const { data, error } = await db.from("attempts").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) throw notFound();
  return data as unknown as AttemptRow;
}

/** Saves answers when the learner leaves the page. Does nothing to a submitted attempt. */
export async function saveProgress({ db }: UserContext, id: string, answers: AttemptAnswers, elapsedSeconds: number): Promise<void> {
  const { data, error } = await db
    .from("attempts")
    .update({ answers: answers as never, elapsed_seconds: elapsedSeconds })
    .eq("id", id)
    .eq("status", "in_progress")
    .select("id");
  if (error) throw error;
  if (!data?.length) throw notFound();
}

/** Deletes an unfinished attempt ("redo from scratch"). */
export async function discardAttempt({ db }: UserContext, id: string): Promise<void> {
  const { data, error } = await db.from("attempts").delete().eq("id", id).eq("status", "in_progress").select("id");
  if (error) throw error;
  if (!data?.length) throw notFound();
}

/** Seen the answers of this test in the last 24 hours? Any other submitted attempt of it counts. */
async function hasSeenAnswers({ db }: UserContext, testId: string, exceptId: string): Promise<boolean> {
  const since = new Date(Date.now() - PEEK_WINDOW_MS).toISOString();
  const { count, error } = await db
    .from("attempts")
    .select("id", { count: "exact", head: true })
    .eq("test_ref", testId)
    .eq("status", "submitted")
    .gte("submitted_at", since)
    .neq("id", exceptId);
  if (error) throw error;
  return (count ?? 0) > 0;
}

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

const SECRET_FIELDS = ["answers", "explanation", "evidenceSpan", "paraphrasePairs", "keywords"] as const;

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

export type TestProgress = {
  openAttempt: { id: string; mode: string; answered: number; parts: number[] } | null;
  practicedParts: number[];
  submittedCount: number;
};

/** For each test: the unfinished attempt (if any) and which parts the user already practised. */
export async function readTestProgress({ db }: UserContext, testIds: string[]): Promise<Record<string, TestProgress>> {
  const out: Record<string, TestProgress> = Object.fromEntries(testIds.map((id) => [id, { openAttempt: null, practicedParts: [], submittedCount: 0 }]));
  if (!testIds.length) return out;
  const { data, error } = await db.from("attempts").select("id, test_ref, mode, status, parts, answers").in("test_ref", testIds);
  if (error) throw error;
  for (const row of data ?? []) {
    const entry = out[row.test_ref!];
    if (!entry) continue;
    if (row.status === "in_progress") {
      const answered = Object.values((row.answers ?? {}) as AttemptAnswers).filter((a) => (Array.isArray(a.value) ? a.value.length : (a.value ?? "").trim())).length;
      entry.openAttempt = { id: row.id, mode: row.mode, answered, parts: row.parts };
    } else {
      entry.submittedCount += 1;
      for (const part of row.parts) if (!entry.practicedParts.includes(part)) entry.practicedParts.push(part);
    }
  }
  return out;
}

export type HistoryItem = Pick<AttemptRow, "id" | "test_ref" | "mode" | "skill" | "parts" | "submitted_at" | "elapsed_seconds" | "raw_score" | "max_score" | "band" | "band_is_floor" | "band_pending"> & { title: string | null };

/** Submitted attempts, newest first, with the test title. */
export async function readHistory({ db }: UserContext, limit = 100): Promise<HistoryItem[]> {
  const { data, error } = await db
    .from("attempts")
    .select("id, test_ref, mode, skill, parts, submitted_at, elapsed_seconds, raw_score, max_score, band, band_is_floor, band_pending")
    .eq("status", "submitted")
    .order("submitted_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  const refs = [...new Set((data ?? []).map((r) => r.test_ref).filter(Boolean))] as string[];
  const titles = new Map<string, string>();
  if (refs.length) {
    const { data: rows, error: e2 } = await contentDb().from("tests").select("id, title").in("id", refs);
    if (e2) throw e2;
    for (const r of rows ?? []) titles.set(r.id as string, r.title as string);
  }
  return (data ?? []).map((r) => ({ ...(r as unknown as Omit<HistoryItem, "title">), title: titles.get(r.test_ref ?? "") ?? null }));
}
