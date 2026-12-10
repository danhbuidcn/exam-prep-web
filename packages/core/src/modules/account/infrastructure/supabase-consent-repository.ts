import type { DbClient } from "../../../platform/user-context";
import type { ConsentRepository } from "../domain/account-repository";

export const supabaseConsentRepository = (db: DbClient): ConsentRepository => ({
  async listNewestFirst(userId) {
    const { data, error } = await db
      .from("consents")
      .select("kind, granted, policy_version, created_at")
      .eq("user_id", userId)
      .order("id", { ascending: false });
    if (error) throw error;
    return data;
  },
  async add(userId, { kind, granted, policyVersion }) {
    const { error } = await db.from("consents").insert({ user_id: userId, kind, granted, policy_version: policyVersion });
    if (error) throw error;
  },
  async setSendAudioToAi(userId, allowed) {
    const { error } = await db.from("user_settings").update({ send_audio_to_ai: allowed }).eq("user_id", userId);
    if (error) throw error;
  },
});
