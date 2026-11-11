import { readProfile } from "../profile/repo";
import type { UserContext } from "../user-context";
import { BADGES, newlyEarned } from "./badges";
import { dayNumber, localDay, nextStreak } from "./streak";
import { XP, levelFromXp, type XpKind } from "./xp";

const FULL_TEST_KINDS: XpKind[] = ["listening_full", "reading_full"];

async function totalXp({ db: client, userId }: UserContext): Promise<number> {
  const { data, error } = await client.rpc("xp_total", { p_user: userId });
  if (error) throw error;
  return Number(data);
}

async function getStreak({ db: client, userId }: UserContext) {
  const { data, error } = await client
    .from("streaks")
    .select("current, longest, last_day")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ?? { current: 0, longest: 0, last_day: null };
}

/** Like `awardXp`, but a repeated (kind, ref) pays nothing. Returns false when the event already existed. */
export async function awardXpOnce(ctx: UserContext, kind: XpKind, ref: string, amount?: number): Promise<boolean> {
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
  const { error: xpError } = await client
    .from("xp_events")
    .insert({ user_id: userId, kind, amount, ref: ref ?? null });
  if (xpError) throw xpError;

  const profile = await readProfile(ctx);
  const streak = nextStreak(await getStreak(ctx), new Date(), profile.timezone);
  const { error: streakError } = await client
    .from("streaks")
    .upsert({ user_id: userId, ...streak }, { onConflict: "user_id" });
  if (streakError) throw streakError;

  const total = await totalXp(ctx);
  const { level } = levelFromXp(total);

  const { data: owned, error: ownedError } = await client
    .from("badges")
    .select("code")
    .eq("user_id", userId);
  if (ownedError) throw ownedError;

  const { count: tests, error: testsError } = await client
    .from("xp_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("kind", FULL_TEST_KINDS);
  if (testsError) throw testsError;

  // Cards and target band have no data source yet (vocab and test-result tables come later).
  const newBadges = newlyEarned(
    { streak: streak.current, level, cards: 0, tests: tests ?? 0, bandReached: false },
    owned.map((b) => b.code),
  );

  if (newBadges.length > 0) {
    const { error: badgeError } = await client
      .from("badges")
      .insert(newBadges.map((code) => ({ user_id: userId, code })));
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

export async function getProgressSummary(ctx: UserContext): Promise<{ xp: number; level: number; streak: number }> {
  const [xp, streak, profile] = await Promise.all([totalXp(ctx), getStreak(ctx), readProfile(ctx)]);
  const today = localDay(new Date(), profile.timezone);
  // A streak whose last day is older than yesterday has already lapsed.
  const alive = streak.last_day !== null && dayNumber(today) - dayNumber(streak.last_day) <= 1;
  return { xp, level: levelFromXp(xp).level, streak: alive ? streak.current : 0 };
}
