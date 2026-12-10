import type { AttemptAnswers } from "@exam-prep/shared";
import type { AttemptRow, HistoryItem, NewAttempt, ProgressRow, SubmittedAttempt } from "./attempt";
import type { SubmittedRow } from "./error-log";
import type { ExamMeta, ExamParent } from "./exam";
import type { TestRef, TestRow, TestSummary } from "./test-content";

export type TestFilter = { program: string; skill?: string; module?: string };

export type TestCatalog = {
  list(filter: TestFilter): Promise<TestSummary[]>;
  exists(id: string): Promise<boolean>;
  byId(id: string, version: number): Promise<TestRow | null>;
  latestVersion(id: string): Promise<number | null>;
  titles(ids: string[]): Promise<Map<string, string>>;
  refs(program: string): Promise<TestRef[]>;
};

export type AttemptRepository = {
  findOpen(testId: string, mode: string): Promise<AttemptRow | null>;
  create(userId: string, attempt: NewAttempt): Promise<AttemptRow>;
  find(id: string): Promise<AttemptRow | null>;
  saveOpenProgress(id: string, answers: AttemptAnswers, elapsedSeconds: number): Promise<boolean>;
  discardOpen(id: string): Promise<boolean>;
  countSubmittedSince(testId: string, since: Date, exceptId: string): Promise<number>;
  submitOpen(id: string, submitted: SubmittedAttempt): Promise<boolean>;
  setAnswers(id: string, answers: AttemptAnswers): Promise<void>;
  progressRows(testIds: string[]): Promise<ProgressRow[]>;
  history(limit: number): Promise<Omit<HistoryItem, "title">[]>;
  submittedSince(since: Date): Promise<SubmittedRow[]>;
};

export type ExamRepository = {
  findOpenParent(): Promise<ExamParent | null>;
  createParent(userId: string, sections: readonly string[], meta: ExamMeta): Promise<ExamParent>;
  children(parentId: string): Promise<AttemptRow[]>;
  submittedExamRefs(filter: { testIds?: string[]; skill?: string }): Promise<string[]>;
  moveTo(parentId: string, section: number, finishedAt: string | null): Promise<void>;
};

export type TestXpKind = `${"listening" | "reading"}_${"full" | "drill"}`;

export type TestXpAwarder = { awardOnce(kind: TestXpKind, ref: string): Promise<number> };
