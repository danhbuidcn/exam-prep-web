import { AppError } from "@exam-prep/shared";
import type { AttemptRow } from "../domain/attempt";
import type { AttemptRepository, ExamRepository, TestCatalog, TestXpAwarder } from "../domain/mock-test-repository";
import type { TestRow } from "../domain/test-content";

export type MockTestPorts = {
  tests: TestCatalog;
  attempts: AttemptRepository;
  exams: ExamRepository;
  xp: TestXpAwarder;
  userId: string;
  now: () => Date;
};

export const attemptNotFound = () => new AppError("attempt_not_found");

export async function attemptOrThrow(ports: MockTestPorts, id: string): Promise<AttemptRow> {
  const row = await ports.attempts.find(id);
  if (!row) throw attemptNotFound();
  return row;
}

export async function testOrThrow(tests: TestCatalog, id: string, version: number): Promise<TestRow> {
  const test = await tests.byId(id, version);
  if (!test) throw new AppError("content_not_found", { table: "tests", id });
  return test;
}

export async function latestVersionOrThrow(ports: MockTestPorts, id: string): Promise<number> {
  const version = await ports.tests.latestVersion(id);
  if (version === null) throw new AppError("content_not_found", { table: "tests", id });
  return version;
}
