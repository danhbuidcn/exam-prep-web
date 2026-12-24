import type { DbClient } from "../../../platform/user-context";
import type { RewardStore } from "../domain/progress-repository";

export const supabaseRewardStore = (client: DbClient): RewardStore => ({
  async grantBadges(userId, codes) {
    const { error } = await client.from("badges").upsert(
      codes.map((code) => ({ user_id: userId, code })),
      { onConflict: "user_id,code", ignoreDuplicates: true },
    );
    if (error) throw error;
  },
  async notify(userId, notes) {
    const { error } = await client.from("notifications").insert(notes.map((note) => ({ user_id: userId, ...note })));
    if (error) throw error;
  },
  async latestNotifications(limit) {
    const { data, error } = await client
      .from("notifications")
      .select("id, kind, title, body, link, read_at, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },
  async markAllRead(userId, at, id) {
    const q = client.from("notifications").update({ read_at: at.toISOString() }).eq("user_id", userId).is("read_at", null);
    const { error } = await (id ? q.eq("id", id) : q);
    if (error) throw error;
  },
});

export async function countDueCards(client: DbClient, at: Date): Promise<number> {
  const { count, error } = await client.from("srs_cards").select("id", { count: "exact", head: true }).lte("due", at.toISOString());
  if (error) throw error;
  return count ?? 0;
}
