import { LIST_PAGE_SIZE, listOf, type ListSpec } from "@exam-prep/shared";
import { testProgressOf, type HistoryItem, type TestProgress } from "../domain/attempt";
import type { TestCatalog } from "../domain/mock-test-repository";
import { facetOf, type TestFacet, type TestSummary } from "../domain/test-content";
import type { MockTestPorts } from "./mock-test-ports";

type TestItem = TestSummary & { progress: TestProgress };

const HISTORY_LIMIT = 100;
const HISTORY_PAGE_SOURCE = 1000;

export const TEST_LIST: ListSpec<TestItem> = {
  mode: "page",
  size: LIST_PAGE_SIZE,
  text: (test) => `${test.title} ${test.series ?? ""}`,
  filters: { series: (test) => test.series },
};

export async function readTestProgress(ports: MockTestPorts, testIds: string[]): Promise<Record<string, TestProgress>> {
  return testProgressOf(testIds, testIds.length ? await ports.attempts.progressRows(testIds) : []);
}

export async function testListPage(ports: MockTestPorts, raw: Record<string, string | undefined>) {
  const skill = raw.skill === "listening" || raw.skill === "reading" ? raw.skill : undefined;
  const tests = await ports.tests.list({ program: "ielts", skill, module: skill === "reading" ? raw.module : undefined });
  const progress = await readTestProgress(
    ports,
    tests.map((test) => test.id),
  );
  const all: TestItem[] = tests.map((test) => ({ ...test, progress: progress[test.id] }));
  const resumable = all.filter((test) => test.progress.openAttempt);
  const random =
    all.find((test) => test.progress.submittedCount === 0 && !test.progress.openAttempt) ?? all.find((test) => !test.progress.openAttempt);
  return {
    ...listOf(all, raw, TEST_LIST),
    resumable,
    randomId: random?.id ?? null,
    series: [...new Set(all.map((test) => test.series).filter(Boolean))] as string[],
  };
}

export async function readHistory(ports: MockTestPorts, limit = HISTORY_LIMIT): Promise<HistoryItem[]> {
  const rows = await ports.attempts.history(limit);
  const refs = [...new Set(rows.map((row) => row.test_ref).filter(Boolean))] as string[];
  const titles = refs.length ? await ports.tests.titles(refs) : new Map<string, string>();
  return rows.map((row) => ({ ...row, title: titles.get(row.test_ref ?? "") ?? null }));
}

export const attemptKind = (item: Pick<HistoryItem, "mode" | "parts">) =>
  item.mode === "exam" ? "exam" : item.parts.length ? "practice" : "full";

export const HISTORY_LIST: ListSpec<HistoryItem> = {
  mode: "page",
  size: 10,
  text: (item) => item.title ?? "",
  filters: { mode: attemptKind, skill: (item) => item.skill },
};

export async function historyPage(ports: MockTestPorts, raw: Record<string, string | undefined>) {
  return listOf(await readHistory(ports, HISTORY_PAGE_SOURCE), raw, HISTORY_LIST);
}

export async function listTestFacets(tests: TestCatalog, program: string): Promise<TestFacet[]> {
  const facets: TestFacet[] = [];
  for (const summary of await tests.list({ program })) {
    const test = await tests.byId(summary.id, summary.version);
    if (test) facets.push(facetOf(test));
  }
  return facets;
}
