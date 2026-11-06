import type { AppVersionInfo } from "@exam-prep/shared";
import { db } from "../db/admin";

// Latest released app version. The mobile app compares its build number with minVersionCode.
export async function readAppVersion(): Promise<AppVersionInfo> {
  const { data, error } = await db().from("app_config").select("*").single();
  if (error) throw error;
  return {
    latestVersion: data.latest_version,
    minVersionCode: data.min_version_code,
    updateUrl: data.update_url,
  };
}
