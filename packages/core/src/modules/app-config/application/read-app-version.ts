import type { AppVersionInfo } from "@exam-prep/shared";
import type { AppVersionRepository } from "../domain/app-version-repository";

export const readAppVersion = (versions: AppVersionRepository): Promise<AppVersionInfo> => versions.read();
