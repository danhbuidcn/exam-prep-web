import type { Profile } from "@exam-prep/shared";
import { readProfile } from "../profile/repo";
import type { UserContext } from "../platform/user-context";
import { BADGES, newlyEarned } from "./badges";
import { dailyGoalOf, xpOnDay, type DailyGoal } from "./daily-goal";
import { dayNumber, localDay } from "./streak";
import { XP, levelFromXp, type XpKind } from "./xp";

async function totalXp({ db: client, userId }: UserContext): Promise<number> {
  const { data, error } = await client.rpc("xp_total", { p_user: userId });
  if (error) throw error;
  return Number(data);
}

async function getStreak({ db: client, userId }: UserContext) {
  const { data, error } = await client.from("streaks").select("current, longest, last_day").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data ?? { current: 0, longest: 0, last_day: null };
}

export function testXpRef(testRef: string, parts: readonly number[] = []): string {
  return parts.length ? `test:${testRef}#${[...parts].sort((a, b) => a - b).join("")}` : `test:${testRef}`;
}

export async function awardXpOnce(ctx: UserContext, kind: XpKind, ref: string, amount?: number): Promise<boolean> {
  const { data: paid, error } = await ctx.db
    .from("xp_events")
    .select("id")
    .eq("user_id", ctx.userId)
    .eq("kind", kind)
    .eq("ref", ref)
    .limit(1);
  if (error) throw error;
  if (paid?.length) return false;
  try {
    await awardXp(ctx, kind, ref, amount);
    return true;
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return false;
    throw e;
  }
}

export async function awardXp(
  ctx: UserContext,
  kind: XpKind,
  ref?: string,
  amount: number = XP[kind],
): Promise<{ total: number; level: number; newBadges: string[] }> {
  const { db: client, userId } = ctx;
  const { data, error } = await client.rpc("award_xp", {
    p_user: userId,
    p_kind: kind,
    p_amount: amount,
    p_ref: ref ?? null,
  });
  if (error) throw error;
  const result = data as { total: number; streak: number; owned_badges: string[]; full_tests: number };
  const total = Number(result.total);
  const { level } = levelFromXp(total);

  const newBadges = newlyEarned(
    { streak: result.streak, level, cards: 0, tests: result.full_tests, bandReached: false },
    result.owned_badges,
  );

  if (newBadges.length > 0) {
    const { error: badgeError } = await client.from("badges").upsert(
      newBadges.map((code) => ({ user_id: userId, code })),
      { onConflict: "user_id,code", ignoreDuplicates: true },
    );
    if (badgeError) throw badgeError;
    const { error: notifyError } = await client.from("notifications").insert(
      newBadges.map((code) => ({
        user_id: userId,
        kind: "badge",
        title: "New badge",
        body: BADGES[code].title,
      })),
    );
    if (notifyError) throw notifyError;
  }

  return { total, level, newBadges };
}

async function recentXpEvents({ db: client }: UserContext): Promise<{ amount: number; created_at: string }[]> {
  const since = new Date(Date.now() - 50 * 3_600_000).toISOString();
  const { data, error } = await client.from("xp_events").select("amount, created_at").gte("created_at", since).limit(1000);
  if (error) throw error;
  return data ?? [];
}

export type ProgressSummary = { xp: number; level: number; streak: number; goal: DailyGoal };

export async function getProgressSummary(ctx: UserContext, known?: Profile | Promise<Profile>): Promise<ProgressSummary> {
  const [xp, streak, profile, events] = await Promise.all([totalXp(ctx), getStreak(ctx), known ?? readProfile(ctx), recentXpEvents(ctx)]);
  const today = localDay(new Date(), profile.timezone);
  const alive = streak.last_day !== null && dayNumber(today) - dayNumber(streak.last_day) <= 1;
  const goal = dailyGoalOf({
    xpToday: xpOnDay(events, today, profile.timezone),
    minutesPerDay: profile.minutes_per_day,
    streakLastDay: streak.last_day,
    today,
  });
  return { xp, level: levelFromXp(xp).level, streak: alive ? streak.current : 0, goal };
}
