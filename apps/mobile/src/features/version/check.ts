import type { AppVersionInfo } from '@exam-prep/shared';

export type VersionStatus =
  | { kind: 'ok'; latestVersion: string | null }
  | { kind: 'update'; latestVersion: string; updateUrl: string | null };

/** This build is too old when its build number is below the server's minimum. */
export const needsUpdate = (buildCode: number, info: Pick<AppVersionInfo, 'minVersionCode'>) => buildCode < info.minVersionCode;

/** Asks the server. Any error (no network, server down) lets the user in: a failed check must never lock the app. */
export async function checkVersion(load: () => Promise<AppVersionInfo>, buildCode: number): Promise<VersionStatus> {
  try {
    const info = await load();
    return needsUpdate(buildCode, info)
      ? { kind: 'update', latestVersion: info.latestVersion, updateUrl: info.updateUrl }
      : { kind: 'ok', latestVersion: info.latestVersion };
  } catch {
    return { kind: 'ok', latestVersion: null };
  }
}
