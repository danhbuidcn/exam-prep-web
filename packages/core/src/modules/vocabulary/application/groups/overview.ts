import { dayNumber, localDay } from "../../../study";
import type { VocabularyPorts } from "../vocabulary-ports";
import { masteryOf } from "../../../study";
import { readGroupRows } from "./group-data";
import type { VocabOverview } from "../../domain/group-types";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function vocabOverview(ports: VocabularyPorts, timezone: string, now = ports.now()): Promise<VocabOverview> {
  const cards = await ports.srs.cards();
  const dayOf = (iso: string) => localDay(new Date(iso), timezone);
  const today = localDay(now, timezone);
  const dayIndex = (iso: string) => Math.max(0, Math.round(dayNumber(dayOf(iso)) - dayNumber(today)));
  const upcoming = Array<number>(7).fill(0);
  const dueNow = cards.filter((c) => new Date(c.due) <= now);
  for (const c of cards) {
    const i = dayIndex(c.due);
    if (i < 7) upcoming[i]++;
  }
  const byWord = new Map<string, typeof cards>();
  for (const c of cards) byWord.set(c.user_word_id, [...(byWord.get(c.user_word_id) ?? []), c]);
  const total = await ports.words.count();
  const status = [...byWord.values()].map((cs) =>
    masteryOf(cs.map((c) => ({ state: c.state, scheduled_days: c.scheduled_days, due: c.due }))),
  );
  const [rows, progress, logs] = await Promise.all([
    readGroupRows(ports),
    ports.groups.completions(),
    ports.srs.reviewsSince(new Date(now.getTime() - 2 * DAY_MS).toISOString()),
  ]);
  const progressRows = progress;
  return {
    due: new Set(dueNow.map((c) => c.user_word_id)).size,
    recognition: dueNow.filter((c) => c.direction === "recognition").length,
    production: dueNow.filter((c) => c.direction === "production").length,
    upcoming,
    mine: {
      total,
      mastered: status.filter((s) => s === "mastered").length,
      learning: status.filter((s) => s === "learning").length,
      fresh: Math.max(0, total - byWord.size),
    },
    groups: { done: progressRows.filter((p) => rows.some((g) => g.slug === p.group_slug)).length, total: rows.length },
    todayDone: {
      review: logs.some((reviewedAt) => dayOf(reviewedAt) === today),
      group: progressRows.some((p) => dayOf(p.completed_at) === today),
    },
  };
}
