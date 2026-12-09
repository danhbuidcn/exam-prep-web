import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/AuthProvider";
import { api } from "@/lib/api";

export type Progress = { xp: number; level: number; streak: number };

export function useProgress() {
  const { session } = useAuth();
  return useQuery({ queryKey: ["progress", session?.user.id], queryFn: () => api.get<Progress>("/me/progress"), enabled: !!session });
}
