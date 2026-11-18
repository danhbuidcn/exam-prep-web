// F10: progress over time. Placement checks are left out of every block. No AI.
import { readHistory, type HistoryItem } from "../attempts/service";
import { localDay } from "../progress/streak";
import { wordsByIds } from "../study/vocab-service";
import type { UserContext } from "../user-context";
import { predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "./band";
import type { DayActivity } from "./completion";
import { readActivity, readBandInput, readGradedBands, readPlanProfile, readTypeStats, type GradedPoint } from "./data";
import { addDays, mondayOf } from "./dates";
import { masteryOf, type MasteryState } from "./mastery";
import type { TypeStat } from "./pick-content";

export const STATS_RANGES = ["week", "month", "3m", "6m", "all"] as const;
export type StatsRange = (typeof STATS_RANGES)[number];
const RANGE_DAYS: Record<StatsRange, number | null> = { week: 7, month: 30, "3m": 90, "6m": 180, all: null };
export const HEATMAP_WEEKS = 12;

export type VocabStats = {
  saved: number;
  /** Share of reviews not rated "Again", in the range; null without reviews. */
  remembered: number | null;
  reviews: number;
  due: number;
  directions: { recognition: { cards: number; remembered: number | null }; production: { cards: number; remembered: number | null } };
  cefr: Record<string, number>;
  sources: Record<string, number>;
};

export type StatsView = {
  range: StatsRange;
  today: string;
  activity: { daysStudied: number; thisWeek: { day: string; count: number }[]; heatmap: { day: string; count: number }[] };
  bands: PredictedBands & { targets: Record<SkillCode, number>; target: number; tier: Tier };
  bandHistory: GradedPoint[];
  types: (TypeStat & { share: number; secondsPerQuestion: number })[];
  minutes: { weekStart: string; done: number; required: number }[];
  vocab: VocabStats;
  mastery: MasteryState[];
  recent: { total: number; items: HistoryItem[] };
};

export const activityCount = (a: DayActivity | undefined) =>
  a ? a.vocabSessions + a.newWords + a.grammar + a.grammarChecks + a.dictations + a.attempts.length + a.exams : 0;

/** Heat level of a day: 0 · 1–2 · 3–5 · ≥ 6 activities. */
export const heatLevel = (count: number) => (count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : 3);

function check<T>(result: { data: T | null; error: unknown; count?: number | null }): T {
  if (result.error) throw result.error;
  return result.data as T;
}

async function vocabStats({ db }: UserContext, since: string | null): Promise<VocabStats> {
  const nowIso = new Date().toISOString();
  let logsQuery = db.from("review_logs").select("card_id, rating").limit(10000);
  if (since) logsQuery = logsQuery.gte("reviewed_at", since);
  const [words, cards, logs] = await Promise.all([
    db.from("user_words").select("kind, content_ref, source").limit(10000),
    db.from("srs_cards").select("id, direction, due").limit(20000),
    logsQuery,
  ]);
  const wordRows = check(words) as { kind: string; content_ref: string | null; source: string }[];
  const cardRows = check(cards) as { id: string; direction: string; due: string }[];
  const logRows = check(logs) as { card_id: string; rating: number }[];
  const direction = new Map(cardRows.map((c) => [c.id, c.direction]));
  const share = (list: { rating: number }[]) => (list.length ? list.filter((l) => l.rating > 1).length / list.length : null);
  const sources: Record<string, number> = {};
  for (const w of wordRows) sources[w.source] = (sources[w.source] ?? 0) + 1;
  const library = await wordsByIds(wordRows.filter((w) => w.kind === "word" && w.content_ref).map((w) => w.content_ref!));
  const cefr: Record<string, number> = {};
  for (const word of library.values()) if (word.cefr) cefr[word.cefr] = (cefr[word.cefr] ?? 0) + 1;
  const byDirection = (d: string) => ({
    cards: cardRows.filter((c) => c.direction === d).length,
    remembered: share(logRows.filter((l) => direction.get(l.card_id) === d)),
  });
  return {
    saved: wordRows.length,
    remembered: share(logRows),
    reviews: logRows.length,
    due: cardRows.filter((c) => c.due <= nowIso).length,
    directions: { recognition: byDirection("recognition"), production: byDirection("production") },
    cefr,
    sources,
  };
}

async function weeklyMinutes({ db }: UserContext, sinceDay: string | null) {
  let query = db.from("plans").select("id, week_start").eq("program", "ielts").order("week_start", { ascending: true });
  if (sinceDay) query = query.gte("week_start", mondayOf(sinceDay));
  const plans = check(await query) as { id: string; week_start: string }[];
  const recent = plans.slice(-26);
  if (!recent.length) return [];
  const items = check(await db.from("plan_items").select("plan_id, minutes, optional, status").in("plan_id", recent.map((p) => p.id))) as {
    plan_id: string;
    minutes: number;
    optional: boolean;
    status: string;
  }[];
  return recent.map((p) => {
    const mine = items.filter((i) => i.plan_id === p.id);
    return {
      weekStart: p.week_start,
      done: mine.filter((i) => i.status === "done").reduce((sum, i) => sum + i.minutes, 0),
      required: mine.filter((i) => !i.optional).reduce((sum, i) => sum + i.minutes, 0),
    };
  });
}

export async function readStats(ctx: UserContext, range: StatsRange): Promise<StatsView> {
  const profile = await readPlanProfile(ctx);
  const today = localDay(new Date(), profile.timezone);
  const days = RANGE_DAYS[range];
  const sinceDay = days == null ? null : addDays(today, -(days - 1));
  const since = sinceDay ? `${sinceDay}T00:00:00Z` : null;
  const heatStart = addDays(mondayOf(today), -(HEATMAP_WEEKS - 1) * 7);
  // The heat map always shows 12 weeks, whatever the range; "All" counts active days of the last year.
  const rangeStart = sinceDay ?? addDays(today, -365);
  const activityFrom = rangeStart < heatStart ? rangeStart : heatStart;

  const [bandData, history, typeData, activity, minutes, vocab, recentItems] = await Promise.all([
    readBandInput(ctx, profile),
    readGradedBands(ctx, since ?? undefined),
    readTypeStats(ctx, since),
    readActivity(ctx, activityFrom, today, profile.timezone),
    weeklyMinutes(ctx, sinceDay),
    vocabStats(ctx, since),
    readHistory(ctx, 100),
  ]);
  const bands = predictBands(bandData.input);
  const recent = recentItems.filter((h) => h.mode !== "diagnostic");
  const countOf = (day: string) => activityCount(activity.get(day));
  const studied = [...activity.entries()].filter(([day, a]) => (!sinceDay || day >= sinceDay) && activityCount(a) > 0).length;
  const monday = mondayOf(today);
  const t1 = profile.module === "general" ? "wt1_general" : "wt1_academic";
  return {
    range,
    today,
    activity: {
      daysStudied: studied,
      thisWeek: Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => ({ day, count: countOf(day) })),
      heatmap: Array.from({ length: HEATMAP_WEEKS * 7 }, (_, i) => addDays(heatStart, i)).map((day) => ({ day, count: day > today ? 0 : countOf(day) })),
    },
    bands: { ...bands, targets: profile.targets, target: profile.targetOverall, tier: tierOf(bands.overall) },
    bandHistory: [...history].reverse(),
    types: typeData.stats
      .map((s) => ({ ...s, share: s.questions ? s.correct / s.questions : 0, secondsPerQuestion: s.questions ? Math.round(s.seconds / s.questions) : 0 }))
      .sort((a, b) => a.share - b.share),
    minutes,
    vocab,
    // No graded Writing / Speaking yet (S4): every type starts at 0/2.
    mastery: [
      masteryOf("wt2", bands.w.band, profile.targets.w, []),
      masteryOf(t1, bands.w.band, profile.targets.w, []),
      masteryOf("sp2", bands.s.band, profile.targets.s, []),
    ],
    recent: { total: recent.length, items: recent.slice(0, 5) },
  };
}
