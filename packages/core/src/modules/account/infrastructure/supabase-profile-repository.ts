import type { Database } from "@exam-prep/shared";
import type { DbClient } from "../../../platform/user-context";
import type { ProfileRepository } from "../domain/account-repository";

type TableUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];

export const supabaseProfileRepository = (db: DbClient): ProfileRepository => ({
  async readRows(userId) {
    const [profile, settings, ielts, toeic] = await Promise.all([
      db.from("profiles").select("*").eq("user_id", userId).single(),
      db.from("user_settings").select("*").eq("user_id", userId).single(),
      db.from("ielts_profiles").select("*").eq("user_id", userId).single(),
      db.from("toeic_profiles").select("*").eq("user_id", userId).single(),
    ]);
    for (const result of [profile, settings, ielts, toeic]) if (result.error) throw result.error;
    return { profile: profile.data!, settings: settings.data!, ielts: ielts.data!, toeic: toeic.data! };
  },
  async writeRows(userId, rows) {
    const has = (row: Record<string, unknown>) => Object.keys(row).length > 0;
    const writes = [
      has(rows.profile) &&
        db
          .from("profiles")
          .update(rows.profile as TableUpdate<"profiles">)
          .eq("user_id", userId),
      has(rows.settings) &&
        db
          .from("user_settings")
          .update(rows.settings as TableUpdate<"user_settings">)
          .eq("user_id", userId),
      has(rows.ielts) &&
        db
          .from("ielts_profiles")
          .update(rows.ielts as TableUpdate<"ielts_profiles">)
          .eq("user_id", userId),
      has(rows.toeic) &&
        db
          .from("toeic_profiles")
          .update(rows.toeic as TableUpdate<"toeic_profiles">)
          .eq("user_id", userId),
    ].filter(Boolean);
    for (const result of await Promise.all(writes)) if (result && result.error) throw result.error;
  },
});
