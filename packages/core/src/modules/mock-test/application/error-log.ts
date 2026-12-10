import { AppError, listOf, type ErrorReason, type ListSpec } from "@exam-prep/shared";
import { errorItemsOf, type ErrorItem } from "../domain/error-log";
import { attemptOrThrow, type MockTestPorts } from "./mock-test-ports";

const DAY_MS = 86_400_000;
const ERROR_LOG_DAYS = 30;

export async function readErrorLog(ports: MockTestPorts, days = ERROR_LOG_DAYS): Promise<ErrorItem[]> {
  const rows = await ports.attempts.submittedSince(new Date(ports.now().getTime() - days * DAY_MS));
  const items: ErrorItem[] = [];
  for (const row of rows) {
    if (!row.test_ref || !row.content_version) continue;
    const test = await ports.tests.byId(row.test_ref, row.content_version);
    if (test) items.push(...errorItemsOf(row, test));
  }
  return items;
}

export async function setReason(ports: MockTestPorts, attemptId: string, questionId: string, reason: ErrorReason | null): Promise<void> {
  const attempt = await attemptOrThrow(ports, attemptId);
  if (attempt.status !== "submitted" || (!(questionId in attempt.answers) && reason === null)) throw new AppError("attempt_not_found");
  const answers = { ...attempt.answers, [questionId]: { ...attempt.answers[questionId] } };
  if (reason) answers[questionId].reason = reason;
  else delete answers[questionId].reason;
  await ports.attempts.setAnswers(attemptId, answers);
}

export const ERROR_LIST: ListSpec<ErrorItem> = {
  mode: "page",
  size: 10,
  text: (item) => `${item.prompt} ${item.given} ${item.correct} ${item.testTitle} ${item.groupType.replace(/_/g, " ")}`,
  filters: { skill: (item) => item.skill, reason: (item) => item.reason },
};

export async function errorLogPage(ports: MockTestPorts, raw: Record<string, string | undefined>) {
  const items = await readErrorLog(ports, ERROR_LOG_DAYS);
  return { items, list: listOf(items, raw, ERROR_LIST) };
}
