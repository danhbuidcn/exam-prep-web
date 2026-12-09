import { useQuery } from "@tanstack/react-query";
import type { AppVersionInfo } from "@exam-prep/shared";

import { buildCode } from "@/features/version/build";
import { checkVersion } from "@/features/version/check";
import { api } from "@/lib/api";

export function useVersionStatus() {
  return useQuery({
    queryKey: ["app-version"],
    queryFn: () => checkVersion(() => api.getPublic<AppVersionInfo>("/app-version"), buildCode),
    staleTime: 0,
    retry: false,
  });
}
