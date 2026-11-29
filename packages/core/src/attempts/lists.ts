// Long lists of the mock-test pages (L11 tests, L12 history): docs/specs/design/lists.md
import { listOf, type ListSpec } from "@exam-prep/shared";
import { listTests } from "../content/tests-repo";
import type { UserContext } from "../user-context";
import { readHistory, readTestProgress, type HistoryItem, type TestProgress } from "./service";

type TestItem = Awaited<ReturnType<typeof listTests>>[number] & { progress: TestProgress };

/** L11: series, then test number (the order the content is written in); search the title and series; filter by series. */
export const TEST_LIST: ListSpec<TestItem> = {
  mode: "page",
  size: 12,
  text: (test) => `${test.title} ${test.series ?? ""}`,
  filters: { series: (test) => test.series },
};

export async function testListPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const skill = raw.skill === "listening" || raw.skill === "reading" ? raw.skill : undefined;
  const tests = await listTests({ program: "ielts", skill, module: skill === "reading" ? raw.module : undefined });
  const progress = await readTestProgress(ctx, tests.map((test) => test.id));
  const all: TestItem[] = tests.map((test) => ({ ...test, progress: progress[test.id] }));
  const resumable = all.filter((test) => test.progress.openAttempt);
  // Random: a test never submitted first; when all are done, the first one.
  const random = all.find((test) => test.progress.submittedCount === 0 && !test.progress.openAttempt) ?? all.find((test) => !test.progress.openAttempt);
  return {
    ...listOf(all, raw, TEST_LIST),
    resumable,
    randomId: random?.id ?? null,
    series: [...new Set(all.map((test) => test.series).filter(Boolean))] as string[],
  };
}

/** How the learner took it: exam, one or more parts, or the full test. */
export const attemptKind = (item: Pick<HistoryItem, "mode" | "parts">) => (item.mode === "exam" ? "exam" : item.parts.length ? "practice" : "full");

/** L12: newest first (the order `readHistory` returns), 10 per page; search the test title; filters kind of sitting and skill. */
export const HISTORY_LIST: ListSpec<HistoryItem> = {
  mode: "page",
  size: 10,
  text: (item) => item.title ?? "",
  filters: { mode: attemptKind, skill: (item) => item.skill },
};

export async function historyPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  return listOf(await readHistory(ctx, 1000), raw, HISTORY_LIST);
}
