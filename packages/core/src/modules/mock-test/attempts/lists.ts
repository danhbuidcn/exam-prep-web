import { listOf, type ListSpec } from "@exam-prep/shared";
import { listTests } from "../content/tests-repo";
import type { UserContext } from "../../../platform/user-context";
import { readHistory, readTestProgress, type HistoryItem, type TestProgress } from "./service/index";

type TestItem = Awaited<ReturnType<typeof listTests>>[number] & { progress: TestProgress };

export const TEST_LIST: ListSpec<TestItem> = {
  mode: "page",
  size: 12,
  text: (test) => `${test.title} ${test.series ?? ""}`,
  filters: { series: (test) => test.series },
};

export async function testListPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const skill = raw.skill === "listening" || raw.skill === "reading" ? raw.skill : undefined;
  const tests = await listTests({ program: "ielts", skill, module: skill === "reading" ? raw.module : undefined });
  const progress = await readTestProgress(
    ctx,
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

export const attemptKind = (item: Pick<HistoryItem, "mode" | "parts">) =>
  item.mode === "exam" ? "exam" : item.parts.length ? "practice" : "full";

export const HISTORY_LIST: ListSpec<HistoryItem> = {
  mode: "page",
  size: 10,
  text: (item) => item.title ?? "",
  filters: { mode: attemptKind, skill: (item) => item.skill },
};

export async function historyPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  return listOf(await readHistory(ctx, 1000), raw, HISTORY_LIST);
}
