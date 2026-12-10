import type { DbClient } from "../../../platform/user-context";
import type { XpLedger } from "../domain/progress-repository";
import { XpAlreadyAwarded } from "../domain/xp";

const UNIQUE_VIOLATION = "23505";

type AwardRow = { total: number; streak: number; owned_badges: string[]; full_tests: number };

export const supabaseXpLedger = (client: DbClient): XpLedger => ({
  async award(userId, kind, amount, ref) {
    const { data, error } = await client.rpc("award_xp", { p_user: userId, p_kind: kind, p_amount: amount, p_ref: ref });
    if (error?.code === UNIQUE_VIOLATION) throw new XpAlreadyAwarded();
    if (error) throw error;
    const row = data as AwardRow;
    return { total: Number(row.total), streak: row.streak, ownedBadges: row.owned_badges, fullTests: row.full_tests };
  },
  async hasEvent(userId, kind, ref) {
    const { data, error } = await client.from("xp_events").select("id").eq("user_id", userId).eq("kind", kind).eq("ref", ref).limit(1);
    if (error) throw error;
    return Boolean(data?.length);
  },
  async total(userId) {
    const { data, error } = await client.rpc("xp_total", { p_user: userId });
    if (error) throw error;
    return Number(data);
  },
  async streak(userId) {
    const { data, error } = await client.from("streaks").select("current, longest, last_day").eq("user_id", userId).maybeSingle();
    if (error) throw error;
    return data ?? { current: 0, longest: 0, last_day: null };
  },
  async eventsSince(since, limit) {
    const { data, error } = await client
      .from("xp_events")
      .select("kind, amount, created_at")
      .gte("created_at", since.toISOString())
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },
});
