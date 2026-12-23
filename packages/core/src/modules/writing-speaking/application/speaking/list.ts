import { LIST_PAGE_SIZE, listOf, type ListSpec } from "@exam-prep/shared";
import { aiQuota } from "../grading";
import { speakingTests } from "../prompts";
import type { SpeakingPorts } from "./speaking-ports";

export type SpeakingListItem = { name: string; part1: string[]; part2: string | null; part3: string | null };

export const SPEAKING_LIST: ListSpec<SpeakingListItem> = {
  mode: "page",
  size: LIST_PAGE_SIZE,
  text: (x) => `${x.name} ${[...x.part1, x.part2, x.part3].join(" ").replaceAll("_", " ")}`,
  filters: { topic: (x) => [...x.part1.map((c) => `p1_${c}`), `p2_${x.part2}`, `p3_${x.part3}`] },
};

export async function listSpeaking(ports: SpeakingPorts, raw: Record<string, string | undefined> = {}) {
  const tests = await speakingTests(ports.prompts);
  const attempts = await ports.speaking.testAttempts();
  const done = new Set(attempts.filter((a) => a.status === "submitted").map((a) => a.test_ref));
  const openIds = attempts.filter((a) => a.status === "recording").map((a) => a.id);
  const counts = new Map<string, number>();
  for (const id of await ports.speaking.answeredAttemptIds(openIds)) counts.set(id, (counts.get(id) ?? 0) + 1);
  const open = new Map<string, { id: string; parts: number[]; answered: number }>();
  for (const a of attempts)
    if (a.status === "recording" && a.test_ref && !open.has(a.test_ref))
      open.set(a.test_ref, { id: a.id, parts: a.parts, answered: counts.get(a.id) ?? 0 });
  const fresh = new Set(
    tests
      .filter((t) => !done.has(t.id))
      .slice(-2)
      .map((t) => t.id),
  );
  const cards = tests.map((t) => ({
    id: t.id,
    name: t.name,
    part1: t.part1.map((p) => p.category ?? p.topic).filter(Boolean) as string[],
    part2: t.part2.category,
    part3: t.part3.category,
    done: done.has(t.id),
    isNew: fresh.has(t.id),
    open: open.get(t.id) ?? null,
  }));
  const ordered = [...cards].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }) || (a.id < b.id ? -1 : 1));
  return { tests: cards, list: listOf(ordered, raw, SPEAKING_LIST), ...(await aiQuota(ports.jobs, ports.userId)) };
}
