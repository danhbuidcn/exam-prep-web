import type { AppVersionInfo } from "@exam-prep/shared";

export interface AppVersionRepository {
  read(): Promise<AppVersionInfo>;
}
