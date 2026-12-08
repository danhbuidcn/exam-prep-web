import { listOf, type ListSpec } from "@exam-prep/shared";
import type { UserContext } from "../../user-context";
import { aiQuota, check } from "../jobs-state";
import { writingTests } from "../prompts-repo";

export type WritingListItem = { name: string; topic: string | null; task1: { type: string }; task2: { type: string } };

/** L13: by Task 1 type then test number, 12 per page; search the test name; filters topic and type (Task 1 or Task 2 type). */
export const WRITING_LIST: ListSpec<WritingListItem> = {
  mode: "page",
  size: 12,
  text: (x) => x.name,
  filters: { topic: (x) => x.topic, type: (x) => [x.task1.type, x.task2.type] },
};

export async function listWriting(ctx: UserContext, module: "academic" | "general", raw: Record<string, string | undefined> = {}) {
  const tests = await writingTests();
  const attempts = check<{ id: string; test_ref: string; status: string; tasks: number[] }[]>(
    await ctx.db.from("writing_attempts").select("id, test_ref, status, tasks").order("created_at", { ascending: false }),
  );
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
  // "Mới": the two newest tests of the module that were never done.
  const shown = all.filter((t) => t.module === module);
  const fresh = new Set(shown.filter((t) => !t.done).slice(-2).map((t) => t.id));
  const cards = shown.map((t) => ({ ...t, isNew: fresh.has(t.id) }));
  const ordered = [...cards].sort((a, b) => a.task1.type.localeCompare(b.task1.type) || a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1));
  return { tests: cards, list: listOf(ordered, raw, WRITING_LIST), ...(await aiQuota(ctx)) };
}
