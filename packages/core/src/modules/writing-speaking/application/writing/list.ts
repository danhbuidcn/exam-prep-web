import { LIST_PAGE_SIZE, listOf, type ListSpec } from "@exam-prep/shared";
import { aiQuota } from "../grading";
import { writingTests } from "../prompts";
import type { WritingPorts } from "./writing-ports";

export type WritingListItem = { name: string; topic: string | null; task1: { type: string }; task2: { type: string } };

export const WRITING_LIST: ListSpec<WritingListItem> = {
  mode: "page",
  size: LIST_PAGE_SIZE,
  text: (x) => x.name,
  filters: { topic: (x) => x.topic, type: (x) => [x.task1.type, x.task2.type] },
};

export async function listWriting(ports: WritingPorts, module: "academic" | "general", raw: Record<string, string | undefined> = {}) {
  const tests = await writingTests(ports.prompts);
  const attempts = await ports.writing.attemptSummaries();
  const done = new Set(attempts.filter((a) => a.status === "submitted").map((a) => a.test_ref));
  const open = new Map<string, string>();
  for (const a of attempts) if (a.status === "draft" && !open.has(a.test_ref)) open.set(a.test_ref, a.id);
  const all = tests.map((t) => ({
    id: t.id,
    name: t.name,
    module: t.module,
    topic: t.topic,
    task1: { type: t.task1.type, tone: t.task1.letter_tone },
    task2: { type: t.task2.type },
    done: done.has(t.id),
    openAttemptId: open.get(t.id) ?? null,
  }));
  const shown = all.filter((t) => t.module === module);
  const fresh = new Set(
    shown
      .filter((t) => !t.done)
      .slice(-2)
      .map((t) => t.id),
  );
  const cards = shown.map((t) => ({ ...t, isNew: fresh.has(t.id) }));
  const ordered = [...cards].sort(
    (a, b) => a.task1.type.localeCompare(b.task1.type) || a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1),
  );
  return { tests: cards, list: listOf(ordered, raw, WRITING_LIST), ...(await aiQuota(ports.jobs, ports.userId)) };
}
