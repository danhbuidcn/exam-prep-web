import type { DbClient } from "../../../platform/user-context";
import type { AppVersionRepository } from "../domain/app-version-repository";

export const supabaseAppVersionRepository = (db: DbClient): AppVersionRepository => ({
  async read() {
    const { data, error } = await db.from("app_config").select("*").single();
    if (error) throw error;
    return { latestVersion: data.latest_version, minVersionCode: data.min_version_code, updateUrl: data.update_url };
  },
});
