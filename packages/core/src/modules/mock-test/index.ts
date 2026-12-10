import type { AttemptAnswers, ErrorReason } from "@exam-prep/shared";
import type { UserContext } from "../../platform/user-context";
import { XP, awardXpOnce } from "../progress";
import * as errorLog from "./application/error-log";
import type { MockTestPorts } from "./application/mock-test-ports";
import * as exams from "./application/run-exam";
import * as taking from "./application/take-test";
import * as lists from "./application/test-lists";
import type { ExamMeta, ExamModule } from "./domain/exam";
import type { TestFilter } from "./domain/mock-test-repository";
import { supabaseAttempts, supabaseExams } from "./infrastructure/supabase-attempts";
import { supabaseTestCatalog } from "./infrastructure/supabase-test-catalog";

export type { AttemptMode, AttemptRow, HistoryItem, ResultDetail, SubmitResult, TestProgress } from "./domain/attempt";
export type { ErrorItem } from "./domain/error-log";
export { EXAM_SECTIONS, type ExamResult, type ExamSeries, type ExamState } from "./domain/exam";
export {
  bandForRawScore,
  cefrForBand,
  describeBand,
  gradeQuestion,
  overallBand,
  roundBand,
  speakingBand,
  writingBand,
  type BandWord,
  type Cefr,
  type GradableQuestion,
  type ReadingModule,
  type Skill,
  type SkillBands,
} from "./domain/scoring/bands";
export { gradeAttempt, guessReason, type AttemptResult, type PartResult, type QuestionResult } from "./domain/scoring/grade-test";
export type { TestFacet, TestRow, TestSummary } from "./domain/test-content";
export { sectionText, validateTestBody } from "./domain/validate-test";
export { clearTestCache, ensureContentExists } from "./infrastructure/supabase-test-catalog";

const catalog = supabaseTestCatalog();

const portsOf = (ctx: UserContext): MockTestPorts => ({
  tests: catalog,
  attempts: supabaseAttempts(ctx.db),
  exams: supabaseExams(ctx.db),
  xp: { awardOnce: async (kind, ref) => ((await awardXpOnce(ctx, kind, ref)) ? XP[kind] : 0) },
  userId: ctx.userId,
  now: () => new Date(),
});

export const listTests = (filter: TestFilter) => catalog.list(filter);
export const getTestById = (id: string, version: number) => catalog.byId(id, version);
export const listTestFacets = (program: string) => lists.listTestFacets(catalog, program);
export const testForTaking = (testId: string, version: number, reveal: boolean) => taking.testForTaking(catalog, testId, version, reveal);

export const startAttempt = (ctx: UserContext, input: taking.StartAttemptInput) => taking.startAttempt(portsOf(ctx), input);
export const getAttempt = (ctx: UserContext, id: string) => taking.getAttempt(portsOf(ctx), id);
export const saveProgress = (ctx: UserContext, id: string, answers: AttemptAnswers, elapsedSeconds: number) =>
  taking.saveProgress(portsOf(ctx), id, answers, elapsedSeconds);
export const discardAttempt = (ctx: UserContext, id: string) => taking.discardAttempt(portsOf(ctx), id);
export const submitAttempt = (ctx: UserContext, id: string, answers: AttemptAnswers, elapsedSeconds: number) =>
  taking.submitAttempt(portsOf(ctx), id, answers, elapsedSeconds);
export const readResult = (ctx: UserContext, id: string) => taking.readResult(portsOf(ctx), id);

export const readTestProgress = (ctx: UserContext, testIds: string[]) => lists.readTestProgress(portsOf(ctx), testIds);
export const readHistory = (ctx: UserContext, limit?: number) => lists.readHistory(portsOf(ctx), limit);
export const testListPage = (ctx: UserContext, raw: Record<string, string | undefined>) => lists.testListPage(portsOf(ctx), raw);
export const historyPage = (ctx: UserContext, raw: Record<string, string | undefined>) => lists.historyPage(portsOf(ctx), raw);

export const listExamSeries = (ctx: UserContext, module: ExamModule) => exams.listExamSeries(portsOf(ctx), module);
export const startExam = (ctx: UserContext, input: ExamMeta) => exams.startExam(portsOf(ctx), input);
export const getExam = (ctx: UserContext, parentId: string) => exams.getExam(portsOf(ctx), parentId);
export const startExamSection = (ctx: UserContext, parentId: string) => exams.startExamSection(portsOf(ctx), parentId);
export const advanceExam = (ctx: UserContext, parentId: string) => exams.advanceExam(portsOf(ctx), parentId);
export const readExamResult = (ctx: UserContext, parentId: string) => exams.readExamResult(portsOf(ctx), parentId);
export const findOpenExam = (ctx: UserContext) => exams.findOpenExam(portsOf(ctx));

export const readErrorLog = (ctx: UserContext, days?: number) => errorLog.readErrorLog(portsOf(ctx), days);
export const setReason = (ctx: UserContext, attemptId: string, questionId: string, reason: ErrorReason | null) =>
  errorLog.setReason(portsOf(ctx), attemptId, questionId, reason);
export const errorLogPage = (ctx: UserContext, raw: Record<string, string | undefined>) => errorLog.errorLogPage(portsOf(ctx), raw);
