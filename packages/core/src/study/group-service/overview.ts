import { check } from "../../db/check";
import { dayNumber, localDay } from "../../progress/streak";
import type { UserContext } from "../../user-context";
import { masteryOf } from "../srs";
import { pageAll } from "../vocab-service";
import { readGroupRows } from "./repo";
import type { VocabOverview } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Counts for the "Ôn tập" tab and the right column of "Nhóm từ". `timezone` decides what "today" means. */
export async function vocabOverview(ctx: UserContext, timezone: string, now = new Date()): Promise<VocabOverview> {
  const cards = await pageAll<{ user_word_id: string; direction: "recognition" | "production"; due: string; state: string; scheduled_days: number }>((a, b) =>
    ctx.db.from("srs_cards").select("user_word_id, direction, due, state, scheduled_days").order("id").range(a, b) as never,
  );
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
  const total = check<{ id: string }[]>(await ctx.db.from("user_words").select("id").limit(5000)).length;
  const status = [...byWord.values()].map((cs) => masteryOf(cs.map((c) => ({ state: c.state, scheduled_days: c.scheduled_days, due: c.due }))));
  const [rows, progress, logs] = await Promise.all([
    readGroupRows(),
    ctx.db.from("user_group_progress").select("group_slug, completed_at").eq("program", "ielts").limit(1000),
    ctx.db.from("review_logs").select("reviewed_at").gte("reviewed_at", new Date(now.getTime() - 2 * DAY_MS).toISOString()).limit(1000),
  ]);
  const progressRows = check<{ group_slug: string; completed_at: string }[]>(progress);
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
      review: check<{ reviewed_at: string }[]>(logs).some((l) => dayOf(l.reviewed_at) === today),
      group: progressRows.some((p) => dayOf(p.completed_at) === today),
    },
  };
}
