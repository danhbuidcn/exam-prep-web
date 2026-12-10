import type { HistoryItem } from "../../mock-test";
import { dailyGoalXp } from "../../progress";
import { localDay } from "../../study";
import { wordsByIds } from "../../vocabulary";
import type { PlanPorts } from "./plan-ports";
import { predictBands, tierOf, type PredictedBands, type SkillCode, type Tier } from "../domain/band";
import type { DayActivity } from "../domain/completion";
import { readActivity, readBandInput, readGradedBands, readPlanProfile, readTypeStats, type GradedPoint } from "./learner-data";
import { addDays, mondayOf } from "../domain/dates";
import { planMasteryOf, type MasteryState } from "../domain/mastery";
import type { TypeStat } from "../domain/pick-content";
import { xpBucketBounds, xpSeries, type XpSeries } from "../domain/xp-buckets";

export const STATS_RANGES = ["week", "month", "3m", "6m", "all"] as const;
export type StatsRange = (typeof STATS_RANGES)[number];
const RANGE_DAYS: Record<StatsRange, number | null> = { week: 7, month: 30, "3m": 90, "6m": 180, all: null };
export const HEATMAP_WEEKS = 12;

export type VocabStats = {
  saved: number;
  remembered: number | null;
  reviews: number;
  due: number;
  directions: { recognition: { cards: number; remembered: number | null }; production: { cards: number; remembered: number | null } };
  cefr: Record<string, number>;
  sources: Record<string, number>;
};

export type WsSummary = Record<"writing" | "speaking", { count: number; average: number | null }>;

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

async function orNull<T>(read: Promise<T>): Promise<T | null> {
  try {
    return await read;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export function wsSummaryOf(rows: { skill: string; overall: number | string | null }[]): WsSummary {
  const of = (skill: "writing" | "speaking") => {
    const bands = rows.filter((r) => r.skill === skill && r.overall != null).map((r) => Number(r.overall));
    return { count: bands.length, average: bands.length ? Math.round((bands.reduce((a, b) => a + b, 0) / bands.length) * 2) / 2 : null };
  };
  return { writing: of("writing"), speaking: of("speaking") };
}

async function wsSummary(ports: PlanPorts, since: string | null): Promise<WsSummary> {
  return wsSummaryOf(await ports.store.feedbackOveralls(since));
}

async function xpByDay(ports: PlanPorts, fromDay: string, timezone: string): Promise<Map<string, number>> {
  const since = new Date(Date.parse(`${fromDay}T00:00:00Z`) - 86_400_000).toISOString();
  const rows = await ports.store.xpEventsSince(since);
  const out = new Map<string, number>();
  for (const r of rows) {
    const day = localDay(new Date(r.created_at), timezone);
    if (day >= fromDay) out.set(day, (out.get(day) ?? 0) + r.amount);
  }
  return out;
}

export const activityCount = (a: DayActivity | undefined) =>
  a ? a.vocabSessions + a.newWords + a.grammar + a.grammarChecks + a.dictations + a.attempts.length + a.exams : 0;

export const heatLevel = (count: number) => (count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : 3);

async function vocabStats(ports: PlanPorts, since: string | null): Promise<VocabStats> {
  const nowIso = new Date().toISOString();
  const { words: wordRows, cards: cardRows, logs: logRows } = await ports.store.vocabRows(since);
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

export async function readStats(ports: PlanPorts, range: StatsRange): Promise<StatsView> {
  const profile = await readPlanProfile(ports);
  const today = localDay(new Date(), profile.timezone);
  const days = RANGE_DAYS[range];
  const sinceDay = days == null ? null : addDays(today, -(days - 1));
  const since = sinceDay ? `${sinceDay}T00:00:00Z` : null;
  const heatStart = addDays(mondayOf(today), -(HEATMAP_WEEKS - 1) * 7);
  const rangeStart = sinceDay ?? addDays(today, -365);
  const activityFrom = rangeStart < heatStart ? rangeStart : heatStart;

  const xpFrom = xpBucketBounds(range, today).bounds[0].from;
  const [bandData, history, typeData, activity, xpDays, ws, vocab, recentItems] = await Promise.all([
    readBandInput(ports, profile),
    orNull(readGradedBands(ports, since ?? undefined)),
    orNull(readTypeStats(ports, since)),
    readActivity(ports, activityFrom, today, profile.timezone),
    orNull(xpByDay(ports, xpFrom, profile.timezone)),
    orNull(wsSummary(ports, since)),
    orNull(vocabStats(ports, since)),
    orNull(ports.recentTests(100)),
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
      heatmap: Array.from({ length: HEATMAP_WEEKS * 7 }, (_, i) => addDays(heatStart, i)).map((day) => ({
        day,
        count: day > today ? 0 : countOf(day),
      })),
    },
    bands: { ...bands, targets: profile.targets, target: profile.targetOverall, tier: tierOf(bands.overall) },
    bandHistory: history ? [...history].reverse() : null,
    types:
      typeData?.stats
        .map((s) => ({
          ...s,
          share: s.questions ? s.correct / s.questions : 0,
          secondsPerQuestion: s.questions ? Math.round(s.seconds / s.questions) : 0,
        }))
        .sort((a, b) => a.share - b.share) ?? null,
    ws,
    xp: xpDays ? xpSeries(range, today, dailyGoalXp(profile.minutesPerDay), xpDays) : null,
    vocab,
    mastery: [
      planMasteryOf("wt2", bands.w.band, profile.targets.w, []),
      planMasteryOf(t1, bands.w.band, profile.targets.w, []),
      planMasteryOf("sp2", bands.s.band, profile.targets.s, []),
    ],
    recent: recent ? { total: recent.length, items: recent.slice(0, 5) } : null,
  };
}
