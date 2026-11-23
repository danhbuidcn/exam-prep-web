// F10: progress over time. Placement checks are left out of every block. No AI.
import { readHistory, type HistoryItem } from "../attempts/service";
import { dailyGoalXp } from "../progress/daily-goal";
import { localDay } from "../progress/streak";
import { wordsByIds } from "../study/vocab-service";
import type { UserContext } from "../user-context";
import { predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "./band";
import type { DayActivity } from "./completion";
import { readActivity, readBandInput, readGradedBands, readPlanProfile, readTypeStats, type GradedPoint } from "./data";
import { addDays, mondayOf } from "./dates";
import { masteryOf, type MasteryState } from "./mastery";
import type { TypeStat } from "./pick-content";
import { xpBucketBounds, xpSeries, type XpSeries } from "./xp-buckets";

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

export type WsSummary = Record<"writing" | "speaking", { count: number; average: number | null }>;

/**
 * Blocks read independently: one that fails to load is null and shows its own error (mockup "khối lỗi"),
 * the others still render.
 */
export type StatsView = {
  range: StatsRange;
  today: string;
  activity: { daysStudied: number; thisWeek: { day: string; count: number }[]; heatmap: { day: string; count: number }[] };
  bands: PredictedBands & { targets: Record<SkillCode, number>; target: number; tier: Tier };
  bandHistory: GradedPoint[] | null;
  types: (TypeStat & { share: number; secondsPerQuestion: number })[] | null;
  ws: WsSummary | null;
  xp: XpSeries | null;
  vocab: VocabStats | null;
  mastery: MasteryState[];
  recent: { total: number; items: HistoryItem[] } | null;
};

/** Value of a block's read, or null when it failed (logged; the block shows an error). */
async function orNull<T>(read: Promise<T>): Promise<T | null> {
  try {
    return await read;
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** Graded Writing tasks and Speaking attempts in the range: count and average band. */
export function wsSummaryOf(rows: { skill: string; overall: number | string | null }[]): WsSummary {
  const of = (skill: "writing" | "speaking") => {
    const bands = rows.filter((r) => r.skill === skill && r.overall != null).map((r) => Number(r.overall));
    return { count: bands.length, average: bands.length ? Math.round((bands.reduce((a, b) => a + b, 0) / bands.length) * 2) / 2 : null };
  };
  return { writing: of("writing"), speaking: of("speaking") };
}

async function wsSummary({ db }: UserContext, since: string | null): Promise<WsSummary> {
  let query = db.from("feedback").select("skill, overall").not("overall", "is", null).limit(2000);
  if (since) query = query.gte("created_at", since);
  return wsSummaryOf(check(await query) as { skill: string; overall: number | null }[]);
}

/** XP per local day from the first bucket on. */
async function xpByDay({ db }: UserContext, fromDay: string, timezone: string): Promise<Map<string, number>> {
  const since = new Date(Date.parse(`${fromDay}T00:00:00Z`) - 86_400_000).toISOString();
  const rows = check(await db.from("xp_events").select("amount, created_at").gte("created_at", since).limit(20000)) as { amount: number; created_at: string }[];
  const out = new Map<string, number>();
  for (const r of rows) {
    const day = localDay(new Date(r.created_at), timezone);
    if (day >= fromDay) out.set(day, (out.get(day) ?? 0) + r.amount);
  }
  return out;
}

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

  const xpFrom = xpBucketBounds(range, today).bounds[0].from;
  const [bandData, history, typeData, activity, xpDays, ws, vocab, recentItems] = await Promise.all([
    readBandInput(ctx, profile),
    orNull(readGradedBands(ctx, since ?? undefined)),
    orNull(readTypeStats(ctx, since)),
    readActivity(ctx, activityFrom, today, profile.timezone),
    orNull(xpByDay(ctx, xpFrom, profile.timezone)),
    orNull(wsSummary(ctx, since)),
    orNull(vocabStats(ctx, since)),
    orNull(readHistory(ctx, 100)),
  ]);
  const bands = predictBands(bandData.input);
  const recent = recentItems?.filter((h) => h.mode !== "diagnostic") ?? null;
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
    bandHistory: history ? [...history].reverse() : null,
    types:
      typeData?.stats
        .map((s) => ({ ...s, share: s.questions ? s.correct / s.questions : 0, secondsPerQuestion: s.questions ? Math.round(s.seconds / s.questions) : 0 }))
        .sort((a, b) => a.share - b.share) ?? null,
    ws,
    xp: xpDays ? xpSeries(range, today, dailyGoalXp(profile.minutesPerDay), xpDays) : null,
    vocab,
    // No graded Writing / Speaking yet (S4): every type starts at 0/2.
    mastery: [
      masteryOf("wt2", bands.w.band, profile.targets.w, []),
      masteryOf(t1, bands.w.band, profile.targets.w, []),
      masteryOf("sp2", bands.s.band, profile.targets.s, []),
    ],
    recent: recent ? { total: recent.length, items: recent.slice(0, 5) } : null,
  };
}
